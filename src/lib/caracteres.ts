export const esCifra = (c: string) => c >= "0" && c <= "9";

export const esMinuscula = (c: string) => c >= "a" && c <= "z";

export const empiezaNombre = (c: string) =>
  c === "_" || esMinuscula(c) || (c >= "A" && c <= "Z");

export const esDePalabra = (c: string) => empiezaNombre(c) || esCifra(c);
