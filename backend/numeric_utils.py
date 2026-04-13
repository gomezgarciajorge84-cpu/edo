from dataclasses import dataclass
from typing import Callable, List, Tuple

import numpy as np
from scipy.integrate import solve_ivp

from math_parser import NumericInputError, ensure_finite_number

_MAX_STEPS = 20000
_EPS = 1e-12


@dataclass
class GridInfo:
    xs: np.ndarray
    direction: int
    input_step: float
    adjusted_last_step: bool
    grid_kind: str
    warnings: List[str]


def build_time_grid(start: float, end: float, step: float, *, grid_kind: str = 'fixed') -> GridInfo:
    x0 = ensure_finite_number(start, 'x0/t0')
    x1 = ensure_finite_number(end, 'x1/t1')
    h = ensure_finite_number(step, 'h')
    if h <= 0:
        raise NumericInputError('El paso h debe ser mayor que 0.')
    if abs(x1 - x0) <= _EPS:
        return GridInfo(np.array([x0], dtype=float), 1, h, False, grid_kind, [])
    direction = 1 if x1 > x0 else -1
    total = abs(x1 - x0)
    steps_est = int(np.ceil(total / h))
    if steps_est > _MAX_STEPS:
        raise NumericInputError(f'Se requieren {steps_est} pasos y el máximo permitido es {_MAX_STEPS}. Aumenta h o reduce el intervalo.')
    xs = [x0]
    cur = x0
    adjusted_last_step = False
    while direction * (x1 - cur) > _EPS:
        remaining = abs(x1 - cur)
        dt = min(h, remaining)
        if remaining < h - _EPS:
            adjusted_last_step = True
        cur = cur + direction * dt
        cur = min(cur, x1) if direction > 0 else max(cur, x1)
        xs.append(cur)
    warnings = ['El último paso se ajustó para terminar exactamente en el extremo final del intervalo.'] if adjusted_last_step else []
    return GridInfo(np.array(xs, dtype=float), direction, h, adjusted_last_step, grid_kind, warnings)


def _ensure_finite_scalar(value: float, label: str) -> float:
    out = float(value)
    if not np.isfinite(out):
        raise NumericInputError(f'La evaluación numérica produjo un valor no finito en {label}.')
    return out


def _ensure_finite_vector(values, label: str) -> np.ndarray:
    arr = np.asarray(values, dtype=float)
    if not np.all(np.isfinite(arr)):
        raise NumericInputError(f'La evaluación numérica produjo un valor no finito en {label}.')
    return arr


def integrate_scalar_fixed(f_rhs: Callable[[float, float], float], grid: GridInfo, y0: float, method: str) -> Tuple[np.ndarray, np.ndarray]:
    xs = grid.xs
    ys = np.zeros(len(xs), dtype=float)
    ys[0] = ensure_finite_number(y0, 'y0')
    if len(xs) == 1:
        return xs, ys
    for i in range(len(xs) - 1):
        t, y = xs[i], ys[i]
        dt = xs[i + 1] - xs[i]
        if method == 'euler':
            ys[i + 1] = y + dt * _ensure_finite_scalar(f_rhs(t, y), 'f(x, y)')
        elif method == 'heun':
            k1 = _ensure_finite_scalar(f_rhs(t, y), 'k1')
            k2 = _ensure_finite_scalar(f_rhs(t + dt, y + dt * k1), 'k2')
            ys[i + 1] = y + dt * (k1 + k2) / 2.0
        elif method == 'rk4':
            k1 = _ensure_finite_scalar(f_rhs(t, y), 'k1')
            k2 = _ensure_finite_scalar(f_rhs(t + dt / 2.0, y + dt * k1 / 2.0), 'k2')
            k3 = _ensure_finite_scalar(f_rhs(t + dt / 2.0, y + dt * k2 / 2.0), 'k3')
            k4 = _ensure_finite_scalar(f_rhs(t + dt, y + dt * k3), 'k4')
            ys[i + 1] = y + dt * (k1 + 2 * k2 + 2 * k3 + k4) / 6.0
        else:
            raise NumericInputError(f'Método no soportado: {method}')
    return xs, ys


def integrate_system_fixed(rhs: Callable[[float, np.ndarray], np.ndarray], grid: GridInfo, y0_vec, method: str) -> Tuple[np.ndarray, np.ndarray]:
    xs = grid.xs
    y0_arr = _ensure_finite_vector(y0_vec, 'y0')
    ys = np.zeros((len(xs), len(y0_arr)), dtype=float)
    ys[0] = y0_arr
    if len(xs) == 1:
        return xs, ys
    for i in range(len(xs) - 1):
        t, y = xs[i], ys[i]
        dt = xs[i + 1] - xs[i]
        if method == 'euler':
            ys[i + 1] = y + dt * _ensure_finite_vector(rhs(t, y), 'f(t, y)')
        elif method == 'heun':
            k1 = _ensure_finite_vector(rhs(t, y), 'k1')
            k2 = _ensure_finite_vector(rhs(t + dt, y + dt * k1), 'k2')
            ys[i + 1] = y + dt * (k1 + k2) / 2.0
        elif method == 'rk4':
            k1 = _ensure_finite_vector(rhs(t, y), 'k1')
            k2 = _ensure_finite_vector(rhs(t + dt / 2.0, y + dt * k1 / 2.0), 'k2')
            k3 = _ensure_finite_vector(rhs(t + dt / 2.0, y + dt * k2 / 2.0), 'k3')
            k4 = _ensure_finite_vector(rhs(t + dt, y + dt * k3), 'k4')
            ys[i + 1] = y + dt * (k1 + 2 * k2 + 2 * k3 + k4) / 6.0
        else:
            raise NumericInputError(f'Método no soportado: {method}')
    return xs, ys


def integrate_scalar_adaptive(f_rhs: Callable[[float, float], float], grid: GridInfo, y0: float) -> Tuple[np.ndarray, np.ndarray]:
    xs = grid.xs
    y0_val = ensure_finite_number(y0, 'y0')
    if len(xs) == 1:
        return xs, np.array([y0_val], dtype=float)
    sol = solve_ivp(
        lambda tt, yy: [_ensure_finite_scalar(f_rhs(tt, float(yy[0])), 'f(t, y)')],
        (float(xs[0]), float(xs[-1])),
        [y0_val],
        t_eval=xs,
        max_step=grid.input_step,
        rtol=1e-6,
        atol=1e-9,
    )
    if not sol.success:
        raise NumericInputError(sol.message or 'Falló la integración RK45.')
    return sol.t, sol.y[0]


def integrate_system_adaptive(rhs: Callable[[float, np.ndarray], np.ndarray], grid: GridInfo, y0_vec) -> Tuple[np.ndarray, np.ndarray]:
    xs = grid.xs
    y0_arr = _ensure_finite_vector(y0_vec, 'y0')
    if len(xs) == 1:
        return xs, y0_arr.reshape(1, -1)
    sol = solve_ivp(
        lambda tt, yy: _ensure_finite_vector(rhs(tt, yy), 'f(t, y)'),
        (float(xs[0]), float(xs[-1])),
        y0_arr,
        t_eval=xs,
        max_step=grid.input_step,
        rtol=1e-6,
        atol=1e-9,
    )
    if not sol.success:
        raise NumericInputError(sol.message or 'Falló la integración RK45.')
    return sol.t, sol.y.T


def build_meta(grid: GridInfo, method: str) -> dict:
    last_step = 0.0 if len(grid.xs) < 2 else abs(float(grid.xs[-1] - grid.xs[-2]))
    meta = {
        'method': method.upper(),
        'gridKind': grid.grid_kind,
        'inputStep': grid.input_step,
        'points': int(len(grid.xs)),
        'effectiveLastStep': last_step,
        'xStart': float(grid.xs[0]),
        'xEnd': float(grid.xs[-1]),
    }
    meta['stepMeaning'] = 'Para RK45, h se usa como paso máximo; la integración interna es adaptativa.' if method == 'rk45' else 'Para Euler, Heun y RK4, h se usa como paso fijo.'
    return meta
