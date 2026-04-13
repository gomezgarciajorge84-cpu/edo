from typing import Any, Dict, List
import sympy as sp

from solver import _to_sympy_eq, _build_rhs_first_order


def steps_for_ode(ode: str, xvar: str = 'x', yvar: str = 'y') -> Dict[str, Any]:
    x, y, eq = _to_sympy_eq(ode, xvar=xvar, yvar=yvar)
    f = y(x)

    # Determine order
    expr = sp.simplify(eq.lhs - eq.rhs)
    d1 = sp.Derivative(f, x)
    d2 = sp.Derivative(f, x, 2)

    steps: List[str] = []

    if expr.has(d2) or expr.has(sp.Derivative(f, x, 3)):
        # Higher order: detect a bit more detail
        steps.append("**Orden superior**")
        steps.append("1) Pasa todo al mismo lado:  **F(x, y, y', y'', ...) = 0**")
        steps.append("2) Identifica el tipo: coeficientes constantes vs Cauchy–Euler.")
        # Cauchy–Euler heuristic
        if expr.has(x * d1) or expr.has(x**2 * d2) or expr.has(x * d2) or expr.has(x**3 * sp.Derivative(f, x, 3)):
            steps.append("3) **Cauchy–Euler** (potencias de x):" )
            steps.append("   - Si es homogénea: prueba **y = x^m** y obtén una ecuación algebraica en m.")
            steps.append("   - Alternativa: sustitución **x = e^t** para convertirla a coeficientes constantes.")
            steps.append("4) Aplica condiciones iniciales si existen.")
            return {"ok": True, "kind": "cauchy_euler", "steps": steps}

        steps.append("3) Si es coeficientes constantes (homogénea):" )
        steps.append("   - Supón **y = e^{rx}** → ecuación característica **p(r)=0**.")
        steps.append("   - Raíces reales → exponentes; complejas → seno/coseno; repetidas → multiplica por x^k.")
        steps.append("4) Si no homogénea: superposición + (coeficientes indeterminados o variación de parámetros).")
        steps.append("5) Aplica condiciones iniciales si existen.")
        return {"ok": True, "kind": "orden_superior", "steps": steps}

    # First order: try linear / bernoulli / exact / separable
    try:
        rhs = _build_rhs_first_order(eq, x, y)
    except Exception as e:
        return {"ok": False, "error": str(e)}

    # Bring to standard linear form y' + P(x) y = Q(x)
    # y' = a(x)*y + b(x) => y' - a(x) y = b(x)
    a = sp.simplify(sp.diff(rhs, f))
    if sp.simplify(sp.diff(rhs, f, 2)) == 0:
        # linear
        P = sp.simplify(-a)
        Q = sp.simplify(rhs.subs(f, 0))
        steps.append("**EDO lineal de primer orden**")
        steps.append("1) Escribe en forma estándar:  **y' + P(x) y = Q(x)**")
        steps.append(f"   P(x) = {sp.latex(P)}, \; Q(x) = {sp.latex(Q)}")
        mu = sp.exp(sp.integrate(P, x))
        steps.append("2) Factor integrante:  **μ(x) = e^{\int P(x)\,dx}**")
        steps.append(f"   μ(x) = {sp.latex(mu)}")
        steps.append("3) Multiplica toda la ecuación por μ(x):")
        steps.append("   **μ y' + μ P y = μ Q**")
        steps.append("4) Lado izquierdo: **d/dx[ μ(x) y(x) ]**")
        steps.append("5) Integra:  **μ y = \int μ Q\,dx + C**")
        integral = sp.integrate(mu * Q, x)
        steps.append(f"   \(\int μQ\,dx = {sp.latex(integral)}\)")
        y_expr = sp.simplify((integral + sp.Symbol('C')) / mu)
        steps.append("6) Despeja:")
        steps.append(f"   **y(x) = {sp.latex(y_expr)}**")
        return {"ok": True, "kind": "primer_orden_lineal", "steps": steps}

    # Bernoulli heuristic
    try:
        Y = sp.Symbol('Y')
        poly = sp.Poly(sp.together(rhs).subs(f, Y), Y)
        deg = poly.degree()
        if deg is not None and deg >= 2:
            steps.append("**Bernoulli (heurística)**")
            steps.append("1) Escribe: **y' + P(x) y = Q(x) y^n**")
            steps.append("2) Sustitución: **v = y^{1-n}** (o v = y^{-(n-1)})")
            steps.append("3) La ecuación se vuelve lineal en v(x).")
            steps.append("4) Resuelve v con factor integrante y regresa a y.")
            return {"ok": True, "kind": "primer_orden_bernoulli", "steps": steps}
    except Exception:
        pass

    # Exact heuristic: M(x,y) + N(x,y) y' = 0
    try:
        # expr = M + N*y' (when expanded)
        M = sp.simplify(expr.subs(d1, 0))
        N = sp.simplify(sp.diff(expr, d1))
        if N != 0:
            X, Y2 = sp.symbols('X Y')
            Mxy = sp.simplify(M.subs({x: X, f: Y2}))
            Nxy = sp.simplify(N.subs({x: X, f: Y2}))
            if sp.simplify(sp.diff(Mxy, Y2) - sp.diff(Nxy, X)) == 0:
                steps.append("**EDO exacta**")
                steps.append("1) Escribe en forma diferencial: **M(x,y) dx + N(x,y) dy = 0**")
                steps.append(f"   M(x,y) = {sp.latex(M)}")
                steps.append(f"   N(x,y) = {sp.latex(N)}")
                steps.append("2) Verifica exactitud: **∂M/∂y = ∂N/∂x**")
                steps.append("3) Encuentra el potencial Φ(x,y):")
                steps.append("   - Integra M respecto a x: **Φ = ∫ M dx + g(y)**")
                Phi0 = sp.integrate(M, x)
                steps.append(f"   \(\int M\,dx = {sp.latex(Phi0)}\)")
                steps.append("   - Deriva Φ respecto a y y ajusta g(y) para que Φ_y = N")
                steps.append("4) Solución implícita: **Φ(x,y) = C**")
                return {"ok": True, "kind": "primer_orden_exacta", "steps": steps}
    except Exception:
        pass

    # separable heuristic
    gx, hy = sp.factor_terms(rhs).as_independent(x, as_Add=False)
    if hy.has(f) and not gx.has(f):
        steps.append("**EDO separable (heurística)**")
        steps.append("1) Reescribe como y' = g(x)·h(y)")
        steps.append(f"   g(x) = {sp.latex(gx)}")
        steps.append(f"   h(y) = {sp.latex(hy)}")
        steps.append("2) Separa variables:  dy/h(y) = g(x) dx")
        steps.append("3) Integra ambos lados y despeja y.")
        return {"ok": True, "kind": "primer_orden_separable", "steps": steps}

    return {"ok": True, "kind": "primer_orden_general", "steps": ["Se detectó primer orden, pero no se identificó un tipo con pasos cerrados. Aun así puedes usar el solver simbólico y el numérico."]}
