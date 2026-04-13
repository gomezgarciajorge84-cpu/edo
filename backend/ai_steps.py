import os
from typing import Any, Dict

SYSTEM_PROMPT = (
    'Eres un profesor de ecuaciones diferenciales. '
    'Explicas paso a paso con matemáticas claras, verificables y lenguaje sencillo. '
    'No inventes resultados: si algo no se puede resolver a mano fácilmente, '
    'explica el método general y deja el resultado en forma de integral o ecuación implícita. '
    'Responde en español claro, sin relleno y con estructura didáctica.'
)


def ai_steps(ode: str, kind: str | None = None, lang: str = 'es') -> Dict[str, Any]:
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        return {'ok': False, 'error': 'IA desactivada o API key no configurada en el backend.'}
    try:
        from openai import OpenAI
        client = OpenAI(api_key=api_key)
        model = os.getenv('OPENAI_MODEL', 'gpt-5-mini')
        user = (
            f"Explica paso a paso cómo resolver esta EDO{(' (tipo sugerido: ' + kind + ')') if kind else ''}:\n"
            f'{ode}\n\n'
            'Devuelve la respuesta con este formato exacto, usando títulos con ##:\n'
            '## Clasificación\n'
            '## Paso 1\n'
            '## Paso 2\n'
            '## Paso 3\n'
            '## Solución final\n'
            '## Verificación breve\n\n'
            'Cada sección debe ser corta, clara y entendible para estudiantes. '
            'Menciona la forma estándar de la ecuación, el método usado y el resultado final. '
            'Si la solución cerrada no es simple, indícalo con honestidad.'
        )
        resp = client.responses.create(
            model=model,
            input=[{'role': 'system', 'content': SYSTEM_PROMPT}, {'role': 'user', 'content': user}],
            max_output_tokens=900,
            store=False,
        )
        text = getattr(resp, 'output_text', None) or ''
        if not text:
            try:
                parts = []
                for item in resp.output:
                    if item.type == 'message':
                        for content in item.content:
                            if content.type == 'output_text':
                                parts.append(content.text)
                text = '\n'.join(parts)
            except Exception:
                text = ''
        if not text:
            return {'ok': False, 'error': 'No se recibió texto de la IA.'}
        return {'ok': True, 'text': text, 'model': model}
    except Exception as exc:
        return {'ok': False, 'error': str(exc)}
