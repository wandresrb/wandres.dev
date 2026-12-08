export const USIZE_MAX = 2n ** 64n - 1n;

export type Salida = { valor: bigint } | { panic: string };

export type Candidata = {
  id: string;
  cuerpo: string;
  calcular: (total: bigint, porPagina: bigint) => Salida;
};

const panic = (mensaje: string): Salida => ({ panic: mensaje });
const valor = (v: bigint): Salida => ({ valor: v });

function dividir(a: bigint, b: bigint): Salida {
  return b === 0n ? panic("attempt to divide by zero") : valor(a / b);
}

function sumar(a: bigint, b: bigint): Salida {
  return a + b > USIZE_MAX
    ? panic("attempt to add with overflow")
    : valor(a + b);
}

function restar(a: bigint, b: bigint): Salida {
  return a < b ? panic("attempt to subtract with overflow") : valor(a - b);
}

function divCeil(a: bigint, b: bigint): Salida {
  if (b === 0n) return panic("attempt to divide by zero");
  return valor(a / b + (a % b === 0n ? 0n : 1n));
}

function luego(s: Salida, f: (v: bigint) => Salida): Salida {
  return "panic" in s ? s : f(s.valor);
}

export const especificacion = (total: bigint, porPagina: bigint) =>
  divCeil(total, porPagina);

export const candidatas: Candidata[] = [
  {
    id: "a",
    cuerpo: "total / por_pagina",
    calcular: (t, p) => dividir(t, p),
  },
  {
    id: "b",
    cuerpo: "total / por_pagina + 1",
    calcular: (t, p) => luego(dividir(t, p), (q) => sumar(q, 1n)),
  },
  {
    id: "c",
    cuerpo: "(total + por_pagina - 1) / por_pagina",
    calcular: (t, p) =>
      luego(
        luego(sumar(t, p), (s) => restar(s, 1n)),
        (s) => dividir(s, p),
      ),
  },
  {
    id: "d",
    cuerpo:
      "if total < por_pagina {\n    1\n} else {\n    total.div_ceil(por_pagina)\n}",
    calcular: (t, p) => (t < p ? valor(1n) : divCeil(t, p)),
  },
];

export function iguales(a: Salida, b: Salida) {
  if ("panic" in a || "panic" in b) return "panic" in a && "panic" in b;
  return a.valor === b.valor;
}

export function leerUsize(texto: string): bigint | undefined {
  const limpio = texto.trim().replaceAll("_", "");
  if (limpio === "usize::MAX") return USIZE_MAX;
  if (!/^[0-9]+$/.test(limpio)) return undefined;
  const n = BigInt(limpio);
  return n > USIZE_MAX ? undefined : n;
}

export function escribirUsize(n: bigint) {
  return n === USIZE_MAX ? "usize::MAX" : n.toString();
}
