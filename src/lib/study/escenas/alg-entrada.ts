export interface Limites {
  min?: number;
  max?: number;
  largoMin?: number;
  largoMax?: number;
}

export type Lectura =
  { ok: true; valores: number[] } | { ok: false; error: string };

export function leerNumeros(texto: string, limites: Limites = {}): Lectura {
  const { min = -99, max = 99, largoMin = 1, largoMax = 12 } = limites;
  const trozos = texto
    .replaceAll("−", "-")
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (trozos.length < largoMin)
    return { ok: false, error: `Escribe al menos ${largoMin} números.` };
  if (trozos.length > largoMax)
    return { ok: false, error: `Caben hasta ${largoMax} números.` };
  const valores: number[] = [];
  for (const t of trozos) {
    if (!/^-?\d+$/.test(t))
      return { ok: false, error: `«${t}» no es un número entero.` };
    const v = Number(t);
    if (v < min || v > max)
      return { ok: false, error: `Usa números entre ${min} y ${max}.` };
    valores.push(v);
  }
  return { ok: true, valores };
}
