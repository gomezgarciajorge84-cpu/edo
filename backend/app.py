from __future__ import annotations

import os
import time
from collections import defaultdict, deque
from io import BytesIO
from typing import Deque, Dict

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from werkzeug.exceptions import HTTPException
from werkzeug.middleware.proxy_fix import ProxyFix

from ai_steps import ai_steps
from pdf_report import build_pdf_report
from solver import classify_ode, expr_to_latex, ode_to_latex, solve_numeric, solve_symbolic
from steps import steps_for_ode
from system_solver import solve_system_numeric

load_dotenv()


def _split_origins() -> list[str]:
    raw = os.getenv('ALLOWED_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173')
    origins = [item.strip() for item in raw.split(',') if item.strip()]
    return origins or ['http://localhost:5173', 'http://127.0.0.1:5173']


app = Flask(__name__)
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)
app.config['MAX_CONTENT_LENGTH'] = int(os.getenv('MAX_CONTENT_LENGTH_BYTES', str(1024 * 1024)))

CORS(
    app,
    resources={r'/api/*': {'origins': _split_origins()}},
    methods=['GET', 'POST', 'OPTIONS'],
    allow_headers=['Content-Type', 'Authorization'],
)

_AI_WINDOW_SECONDS = int(os.getenv('AI_RATE_LIMIT_WINDOW_SECONDS', '60'))
_AI_WINDOW_MAX = int(os.getenv('AI_RATE_LIMIT_MAX_REQUESTS', '8'))
_ai_requests: Dict[str, Deque[float]] = defaultdict(deque)


def _json_error(message: str, status: int = 400):
    return jsonify({'ok': False, 'error': message}), status


def _client_id() -> str:
    forwarded = request.headers.get('X-Forwarded-For', '')
    if forwarded:
        return forwarded.split(',')[0].strip()
    return request.remote_addr or 'unknown'


def _rate_limit_ai() -> bool:
    now = time.time()
    bucket = _ai_requests[_client_id()]
    while bucket and now - bucket[0] > _AI_WINDOW_SECONDS:
        bucket.popleft()
    if len(bucket) >= _AI_WINDOW_MAX:
        return False
    bucket.append(now)
    return True


@app.errorhandler(HTTPException)
def handle_http_exception(exc: HTTPException):
    return _json_error(exc.description or 'Error HTTP.', status=exc.code or 400)


@app.errorhandler(Exception)
def handle_unexpected_exception(exc: Exception):
    app.logger.exception('Error inesperado: %s', exc)
    return _json_error('Ocurrió un error interno en el servidor.', status=500)


@app.get('/api/health')
def health():
    return jsonify({'status': 'OK', 'message': 'Backend funcionando', 'aiConfigured': bool(os.getenv('OPENAI_API_KEY')), 'environment': os.getenv('APP_ENV', 'development')})


@app.post('/api/auto/classify')
def api_classify():
    data = request.get_json(force=True) or {}
    ode = (data.get('ode') or '').strip()
    if not ode:
        return _json_error("Falta 'ode'.")
    return jsonify(classify_ode(ode))


@app.post('/api/auto/solve')
def api_solve():
    data = request.get_json(force=True) or {}
    ode = (data.get('ode') or '').strip()
    xvar = (data.get('xvar') or 'x').strip()
    yvar = (data.get('yvar') or 'y').strip()
    ics = data.get('ics') or None
    if not ode:
        return _json_error("Falta 'ode'.")
    return jsonify(solve_symbolic(ode, xvar=xvar, yvar=yvar, ics=ics))


@app.post('/api/auto/steps')
def api_steps():
    data = request.get_json(force=True) or {}
    ode = (data.get('ode') or '').strip()
    xvar = (data.get('xvar') or 'x').strip()
    yvar = (data.get('yvar') or 'y').strip()
    if not ode:
        return _json_error("Falta 'ode'.")
    return jsonify(steps_for_ode(ode, xvar=xvar, yvar=yvar))


@app.post('/api/auto/ai_steps')
def api_ai_steps():
    if not _rate_limit_ai():
        return _json_error('Se alcanzó temporalmente el límite de solicitudes de IA. Intenta de nuevo en un momento.', status=429)
    data = request.get_json(force=True) or {}
    ode = (data.get('ode') or '').strip()
    kind = (data.get('kind') or '').strip() or None
    if not ode:
        return _json_error("Falta 'ode'.")
    return jsonify(ai_steps(ode, kind=kind))


@app.post('/api/auto/num')
def api_num():
    data = request.get_json(force=True) or {}
    ode = (data.get('ode') or '').strip()
    if not ode:
        return _json_error("Falta 'ode'.")
    res = solve_numeric(
        ode,
        x0=data.get('x0', 0.0),
        y0=data.get('y0', 1.0),
        x1=data.get('x1', 10.0),
        h=data.get('h', 0.1),
        method=(data.get('method') or 'rk4').strip().lower(),
        xvar=(data.get('xvar') or 'x').strip(),
        yvar=(data.get('yvar') or 'y').strip(),
        dy0=data.get('dy0', None),
    )
    return jsonify(res), (200 if res.get('ok') else 400)


@app.post('/api/report/pdf')
def api_pdf():
    data = request.get_json(force=True) or {}
    title = (data.get('title') or 'Reporte EDO').strip()
    ode = (data.get('ode') or '').strip()
    method = (data.get('method') or '').strip()
    summary = data.get('summary') or {}
    series = data.get('series') or None
    if not ode:
        return _json_error("Falta 'ode'.")
    pdf_bytes = build_pdf_report(title=title, ode=ode, method=method, summary=summary, series=series)
    return send_file(BytesIO(pdf_bytes), mimetype='application/pdf', as_attachment=True, download_name='reporte_edo.pdf')


@app.post('/api/system/num')
def api_system_num():
    data = request.get_json(force=True) or {}
    eqs = data.get('eqs') or {}
    if not isinstance(eqs, dict) or not eqs:
        return _json_error("Falta 'eqs' (dict var->rhs).")
    res = solve_system_numeric(
        eqs=eqs,
        y0=data.get('y0') or {},
        t0=data.get('t0', 0.0),
        t1=data.get('t1', 10.0),
        h=data.get('h', 0.05),
        method=(data.get('method') or 'rk4').strip().lower(),
        tvar=(data.get('tvar') or 't').strip(),
    )
    return jsonify(res), (200 if res.get('ok') else 400)


@app.post('/api/latex')
def api_latex():
    data = request.get_json(force=True) or {}
    kind = (data.get('kind') or 'expr').strip().lower()
    value = (data.get('value') or '').strip()
    xvar = (data.get('xvar') or 'x').strip()
    yvar = (data.get('yvar') or 'y').strip()
    if not value:
        return _json_error("Falta 'value'.")
    try:
        latex = ode_to_latex(value, xvar=xvar, yvar=yvar) if kind == 'ode' else expr_to_latex(value, xvar=xvar, yvar=yvar)
        return jsonify({'ok': True, 'latex': latex})
    except Exception as exc:
        return _json_error(str(exc))


if __name__ == '__main__':
    port = int(os.environ.get('PORT', '5000'))
    debug = os.environ.get('FLASK_DEBUG', '').strip() == '1'
    app.run(host='0.0.0.0', port=port, debug=debug)
