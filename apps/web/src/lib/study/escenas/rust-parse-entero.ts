export type TipoEntero = "u8" | "u32" | "i32";

export type MotivoParse =
  "Empty" | "InvalidDigit" | "PosOverflow" | "NegOverflow";

export type ResultadoParse =
  { ok: true; valor: bigint } | { ok: false; motivo: MotivoParse };

const rangos: Record<TipoEntero, { min: bigint; max: bigint }> = {
  u8: { min: 0n, max: 255n },
  u32: { min: 0n, max: 4294967295n },
  i32: { min: -2147483648n, max: 2147483647n },
};

export const rangoDe = (tipo: TipoEntero) => rangos[tipo];

export const mensajes: Record<MotivoParse, string> = {
  Empty: "cannot parse integer from empty string",
  InvalidDigit: "invalid digit found in string",
  PosOverflow: "number too large to fit in target type",
  NegOverflow: "number too small to fit in target type",
};

export function parseEntero(texto: string, tipo: TipoEntero): ResultadoParse {
  const bytes = new TextEncoder().encode(texto);
  if (bytes.length === 0) return { ok: false, motivo: "Empty" };
  const { min, max } = rangos[tipo];
  const conSigno = min < 0n;
  const primero = bytes[0]!;
  const mas = 43;
  const menos = 45;
  if ((primero === mas || primero === menos) && bytes.length === 1)
    return { ok: false, motivo: "InvalidDigit" };
  let positivo = true;
  let desde = 0;
  if (primero === mas) desde = 1;
  else if (primero === menos && conSigno) {
    positivo = false;
    desde = 1;
  }
  let valor = 0n;
  for (const b of bytes.subarray(desde)) {
    if (b < 48 || b > 57) return { ok: false, motivo: "InvalidDigit" };
    const digito = BigInt(b - 48);
    valor = positivo ? valor * 10n + digito : valor * 10n - digito;
    if (valor > max) return { ok: false, motivo: "PosOverflow" };
    if (valor < min) return { ok: false, motivo: "NegOverflow" };
  }
  return { ok: true, valor };
}

export function debugDe(r: ResultadoParse) {
  return r.ok ? `Ok(${r.valor})` : `Err(ParseIntError { kind: ${r.motivo} })`;
}
