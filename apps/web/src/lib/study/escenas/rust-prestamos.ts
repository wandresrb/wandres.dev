export type Modo = "lee" | "escribe";

export interface Linea {
  codigo: string;
  presta?: readonly { ref: string; modo: Modo; texto: string }[];
  usa?: readonly { ref: string; texto: string }[];
  dueno?: { modo: Modo; texto: string };
  movible?: boolean;
}

export interface Vida {
  ref: string;
  modo: Modo;
  desde: number;
  hasta: number;
}

export interface Choque {
  linea: number;
  texto: string;
  modo: Modo;
  con: Vida;
  codigo: "E0499" | "E0502";
}

export function vidas(lineas: readonly Linea[]): Vida[] {
  const out: Vida[] = [];
  lineas.forEach((l, i) => {
    for (const p of l.presta ?? [])
      out.push({ ref: p.ref, modo: p.modo, desde: i, hasta: i });
  });
  lineas.forEach((l, i) => {
    for (const u of l.usa ?? []) {
      const v = out.filter((x) => x.ref === u.ref && x.desde < i).at(-1);
      if (v) v.hasta = Math.max(v.hasta, i);
    }
  });
  return out;
}

const chocan = (a: Modo, b: Modo) => a === "escribe" || b === "escribe";

export function choque(lineas: readonly Linea[]): Choque | undefined {
  const todas = vidas(lineas);
  for (let i = 0; i < lineas.length; i++) {
    const l = lineas[i]!;
    const vivas = todas.filter((v) => v.desde < i && v.hasta >= i);
    const accesos = [
      ...(l.presta ?? []).map((p) => ({
        texto: p.texto,
        modo: p.modo,
        ref: p.ref,
      })),
      ...(l.dueno ? [{ ...l.dueno, ref: undefined }] : []),
    ];
    const previas: Vida[] = [];
    for (const a of accesos) {
      const con = [...vivas, ...previas].find((v) => chocan(a.modo, v.modo));
      if (con)
        return {
          linea: i,
          texto: a.texto,
          modo: a.modo,
          con,
          codigo:
            a.modo === "escribe" && con.modo === "escribe" ? "E0499" : "E0502",
        };
      const propia = todas.find((v) => v.ref === a.ref && v.desde === i);
      if (propia) previas.push(propia);
    }
  }
  return undefined;
}

export function lugares(lineas: readonly Linea[], i: number): number[] {
  const l = lineas[i]!;
  const sin = lineas.filter((_, k) => k !== i);
  const creadas = (ref: string) =>
    sin.findIndex((x) => x.presta?.some((p) => p.ref === ref));
  const minimo = Math.max(1, ...(l.usa ?? []).map((u) => creadas(u.ref) + 1));
  const out: number[] = [];
  for (let k = minimo; k <= sin.length; k++) out.push(k);
  return out;
}

export function mover<T>(lineas: readonly T[], de: number, a: number): T[] {
  const sin = lineas.filter((_, k) => k !== de);
  return [...sin.slice(0, a), lineas[de]!, ...sin.slice(a)];
}
