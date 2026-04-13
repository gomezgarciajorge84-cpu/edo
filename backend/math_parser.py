import math
import re
from dataclasses import dataclass
from typing import Dict, Iterable, List, Optional, Sequence

import sympy as sp
from sympy.parsing.sympy_parser import (
    convert_xor,
    implicit_multiplication_application,
    parse_expr,
    standard_transformations,
)

_TRANSFORMS = standard_transformations + (implicit_multiplication_application, convert_xor)
_MAX_EXPR_LENGTH = 300
_ALLOWED_FUNCTIONS: Dict[str, object] = {
    'sin': sp.sin,
    'cos': sp.cos,
    'tan': sp.tan,
    'asin': sp.asin,
    'acos': sp.acos,
    'atan': sp.atan,
    'sinh': sp.sinh,
    'cosh': sp.cosh,
    'tanh': sp.tanh,
    'exp': sp.exp,
    'log': sp.log,
    'ln': sp.log,
    'sqrt': sp.sqrt,
    'Abs': sp.Abs,
    'abs': sp.Abs,
}
_ALLOWED_CONSTANTS = {'pi': sp.pi, 'E': sp.E}
_RESERVED_IDENTIFIERS = {
    'lambda', 'import', 'eval', 'exec', 'globals', 'locals', 'open', 'input',
    'os', 'sys', 'subprocess', 'builtins'
}
_SUP_MAP = {
    '⁰': '^0', '¹': '^1', '²': '^2', '³': '^3', '⁴': '^4',
    '⁵': '^5', '⁶': '^6', '⁷': '^7', '⁸': '^8', '⁹': '^9',
    '⁺': '^+', '⁻': '^-',
}


@dataclass(frozen=True)
class Token:
    kind: str
    text: str


class ParseInputError(ValueError):
    pass


class NumericInputError(ValueError):
    pass


def normalize_math_text(text: str) -> str:
    if text is None:
        raise ParseInputError('La entrada está vacía.')
    s = str(text).strip()
    if not s:
        raise ParseInputError('La entrada está vacía.')
    if len(s) > _MAX_EXPR_LENGTH:
        raise ParseInputError(f'La entrada es demasiado larga (máximo {_MAX_EXPR_LENGTH} caracteres).')
    s = s.replace('−', '-')
    s = s.replace('×', '*')
    s = s.replace('·', '*')
    s = s.replace('÷', '/')
    s = s.replace('“', '"').replace('”', '"')
    s = s.replace('′', "'").replace('″', "''").replace('‴', "'''")
    for src, dst in _SUP_MAP.items():
        s = s.replace(src, dst)
    s = re.sub(r'\s+', ' ', s)
    return s


def split_equation(text: str) -> tuple[str, str]:
    if '=' in text:
        left, right = text.split('=', 1)
        return left.strip(), right.strip()
    return text.strip(), '0'


def _prepare_explicit_dependent_forms(expr: str, xvar: str, yvar: Optional[str]) -> str:
    if not yvar:
        return expr
    escaped_y = re.escape(yvar)
    escaped_x = re.escape(xvar)

    def repl(match: re.Match[str]) -> str:
        order = len(match.group(1) or '')
        return 'YFUNC' if order == 0 else f'D{order}Y'

    pattern = rf"{escaped_y}\s*('*)\s*\(\s*{escaped_x}\s*\)"
    out = re.sub(pattern, repl, expr)
    dep_pattern = rf"(?:YFUNC|D[1-4]Y|{escaped_y}(?:'{{1,4}})?)"
    out = re.sub(rf'([0-9A-Za-z_)])\s*({dep_pattern})', r'\1*\2', out)
    out = re.sub(rf'({dep_pattern})\s*([0-9A-Za-z_(])', r'\1*\2', out)
    return out


def _tokenize(expr: str) -> List[Token]:
    tokens: List[Token] = []
    i = 0
    while i < len(expr):
        ch = expr[i]
        if ch.isspace():
            i += 1
            continue
        if ch.isdigit() or ch == '.':
            start = i
            dot_count = 1 if ch == '.' else 0
            i += 1
            while i < len(expr):
                nxt = expr[i]
                if nxt.isdigit():
                    i += 1
                    continue
                if nxt == '.':
                    dot_count += 1
                    if dot_count > 1:
                        raise ParseInputError(f'Número inválido cerca de "{expr[start:i+1]}".')
                    i += 1
                    continue
                break
            tokens.append(Token('number', expr[start:i]))
            continue
        if ch.isalpha() or ch == '_':
            start = i
            i += 1
            while i < len(expr) and (expr[i].isalnum() or expr[i] == '_'):
                i += 1
            tokens.append(Token('ident', expr[start:i]))
            continue
        if ch in '+-*/^=(),':
            mapping = {'(':'open', ')':'close', ',':'comma', '=':'equal'}
            tokens.append(Token(mapping.get(ch, 'op'), ch))
            i += 1
            continue
        if ch == "'":
            start = i
            while i < len(expr) and expr[i] == "'":
                i += 1
            tokens.append(Token('prime', expr[start:i]))
            continue
        raise ParseInputError(f'Carácter no permitido: "{ch}".')
    return tokens


def _needs_mul(prev: Token, curr: Token, allowed_function_names: set[str]) -> bool:
    atom_end = {'number', 'symbol', 'depvar', 'deriv', 'close'}
    atom_start = {'number', 'symbol', 'depvar', 'deriv', 'open'}
    if prev.kind not in atom_end or curr.kind not in atom_start:
        return False
    if prev.kind == 'symbol' and curr.kind == 'open' and prev.text in allowed_function_names:
        return False
    return True


def _rewrite_tokens(
    tokens: Sequence[Token], *, xvar: str, yvar: Optional[str], dependent_as_function: bool,
    extra_symbol_names: Optional[Iterable[str]] = None,
) -> tuple[str, Dict[str, object]]:
    local_dict: Dict[str, object] = {xvar: sp.Symbol(xvar, real=True), **_ALLOWED_FUNCTIONS, **_ALLOWED_CONSTANTS}
    allowed_function_names = set(_ALLOWED_FUNCTIONS.keys())
    known_symbols = set(extra_symbol_names or [])

    dep_func = sp.Function(yvar) if yvar else None
    if dep_func is not None and dependent_as_function:
        x_symbol = local_dict[xvar]
        local_dict['YFUNC'] = dep_func(x_symbol)
        for order in range(1, 5):
            local_dict[f'D{order}Y'] = sp.Derivative(dep_func(x_symbol), x_symbol, order)

    rendered: List[Token] = []
    i = 0
    while i < len(tokens):
        token = tokens[i]
        if token.kind == 'ident':
            ident = token.text
            next_tok = tokens[i + 1] if i + 1 < len(tokens) else None
            prime_count = len(next_tok.text) if next_tok and next_tok.kind == 'prime' else 0
            if prime_count:
                i += 1
            if ident in _RESERVED_IDENTIFIERS or ident.startswith('__'):
                raise ParseInputError(f'Identificador no permitido: "{ident}".')
            if dependent_as_function and yvar and ident == yvar:
                if prime_count > 4:
                    raise ParseInputError('Solo se soportan derivadas hasta cuarto orden.')
                rendered.append(Token('depvar' if prime_count == 0 else 'deriv', 'YFUNC' if prime_count == 0 else f'D{prime_count}Y'))
            else:
                if ident not in local_dict:
                    known_symbols.add(ident)
                    local_dict[ident] = sp.Symbol(ident, real=True)
                rendered.append(Token('symbol', ident))
        elif token.kind == 'prime':
            raise ParseInputError('Se encontró una prima suelta sin variable asociada.')
        else:
            rendered.append(token)
        i += 1

    out_parts: List[str] = []
    prev: Optional[Token] = None
    for token in rendered:
        if prev is not None and _needs_mul(prev, token, allowed_function_names):
            out_parts.append('*')
        out_parts.append('**' if token.kind == 'op' and token.text == '^' else token.text)
        prev = token
    return ''.join(out_parts), local_dict


def parse_math_expression(
    expr: str, *, xvar: str = 'x', yvar: Optional[str] = 'y', dependent_as_function: bool = True,
    extra_symbol_names: Optional[Iterable[str]] = None,
) -> sp.Expr:
    normalized = normalize_math_text(expr)
    normalized = _prepare_explicit_dependent_forms(normalized, xvar=xvar, yvar=yvar if dependent_as_function else None)
    tokens = _tokenize(normalized)
    rendered, local_dict = _rewrite_tokens(tokens, xvar=xvar, yvar=yvar, dependent_as_function=dependent_as_function, extra_symbol_names=extra_symbol_names)
    try:
        return parse_expr(
            rendered,
            local_dict=local_dict,
            global_dict={'Integer': sp.Integer, 'Float': sp.Float, 'Rational': sp.Rational},
            transformations=_TRANSFORMS,
        )
    except Exception as exc:
        raise ParseInputError(f'No pude interpretar la expresión. Detalle: {exc}') from exc


def ensure_finite_number(value: float, field_name: str) -> float:
    try:
        result = float(value)
    except Exception as exc:
        raise NumericInputError(f'El valor de {field_name} no es numérico.') from exc
    if not math.isfinite(result):
        raise NumericInputError(f'El valor de {field_name} debe ser finito.')
    return result
