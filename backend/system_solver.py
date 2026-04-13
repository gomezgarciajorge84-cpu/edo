from typing import Any, Dict

import numpy as np
import sympy as sp

from math_parser import NumericInputError, ParseInputError, parse_math_expression
from numeric_utils import build_meta, build_time_grid, integrate_system_adaptive, integrate_system_fixed


def solve_system_numeric(eqs: Dict[str, str], t0: float, y0: Dict[str, float], t1: float, h: float, method: str = 'rk4', tvar: str = 't') -> Dict[str, Any]:
    vars_list = list(eqs.keys())
    if not vars_list:
        return {'ok': False, 'error': 'Sistema vacío.'}
    method = (method or 'rk4').strip().lower()
    if method not in {'euler', 'heun', 'rk4', 'rk45'}:
        return {'ok': False, 'error': f'Método no soportado: {method}'}
    t = sp.Symbol(tvar, real=True)
    syms = {name: sp.Symbol(name, real=True) for name in vars_list}
    rhs_exprs = []
    try:
        for name in vars_list:
            rhs_exprs.append(parse_math_expression(eqs[name], xvar=tvar, yvar=None, dependent_as_function=False, extra_symbol_names=vars_list))
    except ParseInputError as exc:
        return {'ok': False, 'error': str(exc)}
    rhs_fun = sp.lambdify((t, *[syms[n] for n in vars_list]), rhs_exprs, 'numpy')
    y0_vec = np.array([float(y0.get(n, 0.0)) for n in vars_list], dtype=float)
    def f_rhs(tt, yy):
        vals = rhs_fun(tt, *yy)
        arr = np.array([float(v) for v in vals], dtype=float)
        if not np.all(np.isfinite(arr)):
            raise NumericInputError('La evaluación del sistema produjo valores no finitos.')
        return arr
    try:
        grid_kind = 'adaptive' if method == 'rk45' else 'fixed'
        grid = build_time_grid(t0, t1, h, grid_kind=grid_kind)
        warnings = list(grid.warnings)
        if method == 'rk45':
            warnings.append('RK45 usa h como paso máximo, no como paso fijo.')
            T, Y = integrate_system_adaptive(f_rhs, grid, y0_vec)
        else:
            T, Y = integrate_system_fixed(f_rhs, grid, y0_vec, method)
        out = {'ok': True, 't': T.tolist(), 'vars': vars_list, 'meta': build_meta(grid, method), 'warnings': warnings}
        for j, name in enumerate(vars_list):
            out[name] = Y[:, j].tolist()
        if len(vars_list) == 2:
            out['phase'] = {'x': out[vars_list[0]], 'y': out[vars_list[1]], 'xName': vars_list[0], 'yName': vars_list[1]}
        return out
    except (NumericInputError, ValueError) as exc:
        return {'ok': False, 'error': str(exc)}
    except Exception as exc:
        return {'ok': False, 'error': f'Error numérico inesperado: {exc}'}
