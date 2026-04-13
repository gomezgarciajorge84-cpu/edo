from __future__ import annotations

from io import BytesIO
from typing import Any, Dict, Optional

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas


def _plot_series(series: Dict[str, Any]) -> Optional[bytes]:
    if not series:
        return None
    x = series.get('x')
    y = series.get('y')
    if not x or not y:
        return None

    fig = plt.figure(figsize=(6.2, 3.2), dpi=140)
    ax = fig.add_subplot(111)
    ax.set_facecolor('#141a22')
    fig.patch.set_facecolor('#0f1115')
    ax.plot(x, y)
    ax.grid(True, alpha=0.25)
    for spine in ax.spines.values():
        spine.set_color((1, 1, 1, 0.25))
    ax.tick_params(colors=(1, 1, 1, 0.75))
    ax.set_title('Simulación', color=(1, 1, 1, 0.9))
    ax.set_xlabel('x', color=(1, 1, 1, 0.75))
    ax.set_ylabel('y', color=(1, 1, 1, 0.75))

    bio = BytesIO()
    fig.tight_layout()
    fig.savefig(bio, format='png', transparent=False)
    plt.close(fig)
    return bio.getvalue()


def build_pdf_report(title: str, ode: str, method: str, summary: Dict[str, Any], series: Optional[Dict[str, Any]] = None) -> bytes:
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=letter)
    w, h = letter

    c.setFillColorRGB(0.08, 0.1, 0.13)
    c.rect(0, 0, w, h, fill=1, stroke=0)

    c.setFillColorRGB(1, 1, 1)
    c.setFont('Helvetica-Bold', 16)
    c.drawString(0.9 * inch, h - 1.0 * inch, title)

    c.setFont('Helvetica', 11)
    c.setFillColorRGB(0.9, 0.92, 0.95)
    c.drawString(0.9 * inch, h - 1.35 * inch, f"Ecuación: {ode}")
    if method:
        c.drawString(0.9 * inch, h - 1.6 * inch, f"Método: {method}")

    y_cursor = h - 1.95 * inch
    if summary:
        c.setFillColorRGB(0.85, 0.9, 1)
        c.setFont('Helvetica-Bold', 12)
        c.drawString(0.9 * inch, y_cursor, 'Resumen')
        y_cursor -= 0.25 * inch
        c.setFont('Helvetica', 10)
        c.setFillColorRGB(0.9, 0.92, 0.95)
        for k, v in list(summary.items())[:10]:
            c.drawString(1.05 * inch, y_cursor, f"• {k}: {v}")
            y_cursor -= 0.2 * inch

    img_bytes = _plot_series(series or {})
    if img_bytes:
        img = ImageReader(BytesIO(img_bytes))
        c.drawImage(img, 0.9 * inch, 1.2 * inch, width=6.8 * inch, height=3.5 * inch, mask='auto')

    c.showPage()
    c.save()
    return buf.getvalue()
