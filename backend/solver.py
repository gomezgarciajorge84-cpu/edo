from typing import Any, Dict, Optional, Tuple

import numpy as np
import sympy as sp

from math_parser import NumericInputError, ParseInputError, parse_math_expression, split_equation
from numeric_utils import (
    build_meta,
    build_time_grid,
    integrate_scalar_adaptive,
    integrate_scalar_fixed,
    integrate_system_adaptive,
    integrate_system_fixed,
)


class _MetaGridAdapter:
    """Adaptador mínimo para reutilizar build_meta con una malla ya calculada."""

    def __init__(self, xs: np.ndarray, grid_kind: str, input_step: float):
        self.xs = np.asarray(xs, dtype=float)
        self.grid_kind = grid_kind
        self.input_step = float(input_step)


def _match_torricelli_coefficient(eq: sp.Eq, x: sp.Symbol, yfun: sp.Function) -> float | None:
    """Detecta la forma y' = -k*sqrt(y) con k constante positiva."""
    try:
        rhs = _build_rhs_first_order(eq, x, yfun)
    except Exception:
        return None
    f = yfun(x)
    sqrt_f = sp.sqrt(f)
    if not rhs.has(sqrt_f):
        return None
    try:
        ratio = sp.simplify(-rhs / sqrt_f)
    except Exception:
        return None
    if ratio.has(x) or ratio.has(f):
        return None
    if ratio.is_real is False:
        return None
    try:
        kval = float(ratio)
    except Exception:
        return None
    return kval if np.isfinite(kval) and kval > 0 else None


def _solve_torricelli_symbolic(x0: float, y0: float, k: float, xvar: str = 'x', yvar: str = 'y') -> Dict[str, Any]:
    if y0 < 0:
        return {'ok': False, 'error': 'Para el modelo de Torricelli se requiere y0 >= 0.'}
    x = sp.Symbol(xvar, real=True)
    y = sp.Function(yvar)
    x0s = sp.Float(x0)
    y0s = sp.Float(y0)
    ks = sp.Float(k)
    t_empty = sp.simplify(x0s + 2 * sp.sqrt(y0s) / ks)
    branch = sp.simplify((sp.sqrt(y0s) - ks * (x - x0s) / 2) ** 2)
    piece = sp.Piecewise((branch, x <= t_empty), (sp.Integer(0), True))
    eq = sp.Eq(y(x), piece)
    return {
        'ok': True,
        'solution': str(eq),
        'latex': sp.latex(eq),
        'warnings': [f'El tanque se vacía en {xvar} = {float(t_empty):.6g}. Después de ese punto, {yvar} = 0.'],
        'modelHint': 'torricelli_piecewise',
    }


def _solve_torricelli_numeric(x0: float, y0: float, x1: float, h: float, method: str, k: float) -> Dict[str, Any]:
    if y0 < 0:
        return {'ok': False, 'error': 'Para el modelo de Torricelli se requiere y0 >= 0.'}
    if x1 < x0:
        return {'ok': False, 'error': 'El modelo de Torricelli en esta plantilla está pensado para avanzar con x1 >= x0.'}

    y0v = float(y0)
    x0v = float(x0)
    x1v = float(x1)
    hv = float(h)
    kv = float(k)
    t_empty = x0v + 2.0 * np.sqrt(max(y0v, 0.0)) / kv
    effective_end = min(x1v, t_empty)
    grid_kind = 'adaptive' if method == 'rk45' else 'fixed'
    grid = build_time_grid(x0v, effective_end, hv, grid_kind=grid_kind)
    warnings = list(grid.warnings)
    if method == 'rk45':
        warnings.append('RK45 usa h como paso máximo, no como paso fijo.')

    def safe_rhs(_t, yy):
        return -kv * np.sqrt(max(float(yy), 0.0))

    if method == 'rk45':
        xs, ys = integrate_scalar_adaptive(safe_rhs, grid, y0v)
    else:
        xs, ys = integrate_scalar_fixed(safe_rhs, grid, y0v, method)

    xs = np.asarray(xs, dtype=float)
    ys = np.maximum(np.asarray(ys, dtype=float), 0.0)
    if x1v > effective_end + 1e-12:
        extra_grid = build_time_grid(effective_end, x1v, hv, grid_kind='fixed')
        extra_xs = extra_grid.xs[1:]
        if len(extra_xs):
            xs = np.concatenate([xs, extra_xs])
            ys = np.concatenate([ys, np.zeros(len(extra_xs), dtype=float)])
        warnings.append(f'El tanque se vacía en x = {t_empty:.6g}. Desde ahí, la altura se fija en y = 0.')

    meta = build_meta(_MetaGridAdapter(xs, grid_kind, hv), method)
    return {
        'ok': True,
        'x': xs.tolist(),
        'y': ys.tolist(),
        'order': 1,
        'meta': meta,
        'warnings': warnings,
        'modelHint': 'torricelli_piecewise',
    }


def ode_to_latex(ode: str, xvar: str = 'x', yvar: str = 'y') -> str:
    _, _, eq = _to_sympy_eq(ode, xvar=xvar, yvar=yvar)
    return sp.latex(eq)


def expr_to_latex(expr: str, xvar: str = 'x', yvar: str = 'y') -> str:
    dependent_as_function = bool(yvar)
    parsed = parse_math_expression(expr, xvar=xvar, yvar=yvar if dependent_as_function else None, dependent_as_function=dependent_as_function)
    return sp.latex(parsed)


def _to_sympy_eq(ode: str, xvar: str = 'x', yvar: str = 'y') -> Tuple[sp.Symbol, sp.Function, sp.Eq]:
    lhs_s, rhs_s = split_equation(ode)
    x = sp.Symbol(xvar, real=True)
    y = sp.Function(yvar)
    try:
        lhs = parse_math_expression(lhs_s, xvar=xvar, yvar=yvar, dependent_as_function=True)
        rhs = parse_math_expression(rhs_s, xvar=xvar, yvar=yvar, dependent_as_function=True)
    except ParseInputError as exc:
        raise ValueError(str(exc)) from exc
    return x, y, sp.Eq(lhs, rhs)


def classify_ode(ode: str) -> Dict[str, Any]:
    x, y, eq = _to_sympy_eq(ode)
    f = y(x)
    d1 = sp.Derivative(f, x)
    d2 = sp.Derivative(f, x, 2)
    d3 = sp.Derivative(f, x, 3)
    expr = sp.simplify(eq.lhs - eq.rhs)

    order = 0
    if expr.has(d3):
        order = 3
    elif expr.has(d2):
        order = 2
    elif expr.has(d1):
        order = 1

    out: Dict[str, Any] = {'order': order, 'type': 'desconocido', 'notes': []}
    if order == 1:
        try:
            rhs = _build_rhs_first_order(eq, x, y)
            f_sym = y(x)
            if sp.simplify(sp.diff(rhs, f_sym, 2)) == 0:
                out['type'] = 'primer_orden_lineal'
                out['notes'].append("Forma y' = a(x)·y + b(x).")
            else:
                gx, hy = sp.factor_terms(rhs).as_independent(x, as_Add=False)
                if hy.has(f_sym) and not gx.has(f_sym):
                    out['type'] = 'primer_orden_separable'
                    out['notes'].append('Separable (heurística).')
                else:
                    try:
                        Y = sp.Symbol('Y')
                        poly = sp.Poly(sp.together(rhs).subs(f_sym, Y), Y)
                        if (poly.degree() or 0) >= 2:
                            out['type'] = 'primer_orden_bernoulli?'
                            out['notes'].append('Parece Bernoulli (hay término y^n).')
                        else:
                            out['type'] = 'primer_orden_general'
                    except Exception:
                        out['type'] = 'primer_orden_general'

            M = sp.simplify(expr.subs(d1, 0))
            N = sp.simplify(sp.diff(expr, d1))
            if N != 0:
                X, Y2 = sp.symbols('X Y')
                Mxy = sp.simplify(M.subs({x: X, f_sym: Y2}))
                Nxy = sp.simplify(N.subs({x: X, f_sym: Y2}))
                if sp.simplify(sp.diff(Mxy, Y2) - sp.diff(Nxy, X)) == 0:
                    out['notes'].append('También parece exacta (M dx + N dy = 0).')
        except Exception:
            out['type'] = 'primer_orden_general'
    elif order >= 2:
        out['type'] = 'orden_superior'
        if expr.has(x * d1) or expr.has(x**2 * d2) or expr.has(x * d2) or expr.has(x**3 * d3):
            out['type'] = 'cauchy_euler?'
            out['notes'].append('Posible Cauchy–Euler (coeficientes tipo potencias de x).')
        out['notes'].append('Se detectó ecuación de orden superior.')
    return out


def solve_symbolic(ode: str, xvar: str = 'x', yvar: str = 'y', ics: Optional[Dict[str, float]] = None) -> Dict[str, Any]:
    try:
        x, y, eq = _to_sympy_eq(ode, xvar=xvar, yvar=yvar)
    except Exception as exc:
        return {'ok': False, 'error': str(exc)}
    f = y(x)
    torricelli_k = _match_torricelli_coefficient(eq, x, y)
    ics_sympy = None
    x0 = None
    y0 = None
    if ics:
        try:
            x0 = float(ics.get('x0'))
            y0 = float(ics.get('y0'))
            ics_sympy = {f.subs(x, x0): y0}
            if 'dy0' in ics and ics['dy0'] is not None:
                ics_sympy[sp.diff(f, x).subs(x, x0)] = float(ics['dy0'])
        except Exception:
            ics_sympy = None
    if torricelli_k is not None and x0 is not None and y0 is not None:
        return _solve_torricelli_symbolic(x0, y0, torricelli_k, xvar=xvar, yvar=yvar)
    try:
        sol = sp.dsolve(eq, f, ics=ics_sympy)
        return {'ok': True, 'solution': str(sol), 'latex': sp.latex(sol)}
    except Exception as exc:
        return {'ok': False, 'error': str(exc)}


def _build_rhs_first_order(eq: sp.Eq, x: sp.Symbol, yfun: sp.Function) -> sp.Expr:
    f = yfun(x)
    d1 = sp.Derivative(f, x)
    expr = sp.simplify(eq.lhs - eq.rhs)
    sol = sp.solve(sp.Eq(expr, 0), d1)
    if not sol:
        raise ValueError("No pude despejar y' para forma explícita.")
    return sp.simplify(sol[0])


def _standardize_method(method: str) -> str:
    m = (method or 'rk4').strip().lower()
    if m not in {'euler', 'heun', 'rk4', 'rk45'}:
        raise NumericInputError(f'Método no soportado: {method}')
    return m


def solve_numeric(ode: str, x0: float, y0: float, x1: float, h: float, method: str = 'rk4', xvar: str = 'x', yvar: str = 'y', dy0: float | None = None) -> Dict[str, Any]:
    try:
        method = _standardize_method(method)
        x, y, eq = _to_sympy_eq(ode, xvar=xvar, yvar=yvar)
    except Exception as exc:
        return {'ok': False, 'error': str(exc)}
    torricelli_k = _match_torricelli_coefficient(eq, x, y)
    if torricelli_k is not None:
        try:
            return _solve_torricelli_numeric(x0, y0, x1, h, method, torricelli_k)
        except (NumericInputError, ValueError) as exc:
            return {'ok': False, 'error': str(exc)}
        except Exception as exc:
            return {'ok': False, 'error': f'Error numérico inesperado: {exc}'}
    f = y(x)
    expr = sp.simplify(eq.lhs - eq.rhs)
    d1 = sp.Derivative(f, x)
    d2 = sp.Derivative(f, x, 2)
    try:
        grid_kind = 'adaptive' if method == 'rk45' else 'fixed'
        grid = build_time_grid(x0, x1, h, grid_kind=grid_kind)
        warnings = list(grid.warnings)
        if method == 'rk45':
            warnings.append('RK45 usa h como paso máximo, no como paso fijo.')
        if expr.has(d2):
            sol = sp.solve(sp.Eq(expr, 0), d2)
            if not sol:
                return {'ok': False, 'error': "No pude despejar y'' (forma explícita)."}
            g = sp.simplify(sol[0])
            v = sp.Symbol('v', real=True)
            g_sub = g.subs({d1: v})
            g_fun = sp.lambdify((x, f, v), g_sub, 'numpy')
            def sys_rhs(t, state):
                yy, vv = state
                return np.array([vv, float(g_fun(t, yy, vv))], dtype=float)
            v0 = 0.0 if dy0 is None else float(dy0)
            if method == 'rk45':
                xs, ys = integrate_system_adaptive(sys_rhs, grid, np.array([y0, v0], dtype=float))
            else:
                xs, ys = integrate_system_fixed(sys_rhs, grid, np.array([y0, v0], dtype=float), method)
            return {'ok': True, 'x': xs.tolist(), 'y': ys[:, 0].tolist(), 'yprime': ys[:, 1].tolist(), 'order': 2, 'meta': build_meta(grid, method), 'warnings': warnings}
        rhs = _build_rhs_first_order(eq, x, y)
        rhs_fun = sp.lambdify((x, f), rhs, 'numpy')
        def f_rhs(t, yy):
            return float(rhs_fun(t, yy))
        if method == 'rk45':
            xs, ys = integrate_scalar_adaptive(f_rhs, grid, y0)
        else:
            xs, ys = integrate_scalar_fixed(f_rhs, grid, y0, method)
        return {'ok': True, 'x': xs.tolist(), 'y': ys.tolist(), 'order': 1, 'meta': build_meta(grid, method), 'warnings': warnings}
    except (NumericInputError, ValueError) as exc:
        return {'ok': False, 'error': str(exc)}
    except Exception as exc:
        return {'ok': False, 'error': f'Error numérico inesperado: {exc}'}
