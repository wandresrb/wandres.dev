import type { Caja, FotoMemoria } from "./cpp-traza";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Mapa {
  ancho: number;
  alto: number;
  zonas: { id: string; titulo: string; rect: Rect }[];
  marcos: Map<string, Rect>;
  bloques: Map<string, Rect>;
  cajas: Map<string, Rect>;
  bytes: Map<string, Rect[]>;
}

export const ANCHO = 760;
export const ANGOSTO = 340;

const PAD = 10;
const CABEZA = 26;
const HUECO = 8;
const CELDA = 28;
export const MAX_BYTES = 8;

const caja = (angosto: boolean) => ({ w: angosto ? 92 : 104, h: 66 });
const ranura = { w: 46, h: 46 };

function colocar(
  cajas: readonly Caja[],
  x: number,
  y: number,
  w: number,
  tam: { w: number; h: number },
  salida: Map<string, Rect>,
) {
  const porFila = Math.max(1, Math.floor((w + HUECO) / (tam.w + HUECO)));
  cajas.forEach((c, k) => {
    salida.set(c.id, {
      x: x + (k % porFila) * (tam.w + HUECO),
      y: y + Math.floor(k / porFila) * (tam.h + HUECO),
      ...tam,
    });
  });
  const filas = Math.max(1, Math.ceil(cajas.length / porFila));
  return filas * tam.h + (filas - 1) * HUECO;
}

export function distribuir(foto: FotoMemoria, angosto: boolean): Mapa {
  const ancho = angosto ? ANGOSTO : ANCHO;
  const tam = caja(angosto);
  const mapa: Mapa = {
    ancho,
    alto: 0,
    zonas: [],
    marcos: new Map(),
    bloques: new Map(),
    cajas: new Map(),
    bytes: new Map(),
  };

  const conEstaticos = foto.estaticos.length > 0;
  const conMonton = foto.monton.length > 0;
  const columnas = conEstaticos ? [132, 0, 0] : [0, 0, 0];
  const resto = ancho - columnas[0]! - (conEstaticos ? HUECO : 0);
  columnas[1] = conMonton ? Math.round((resto - HUECO) * 0.52) : resto;
  columnas[2] = conMonton ? resto - HUECO - columnas[1] : 0;

  const zona = (
    id: string,
    titulo: string,
    y: number,
    h: number,
    x: number,
    w: number,
  ) => mapa.zonas.push({ id, titulo, rect: { x, y, w, h } });

  const estaticos = (x: number, y: number, w: number) => {
    const interior = w - 2 * PAD;
    const tamE = { w: Math.min(tam.w, interior), h: tam.h };
    return (
      CABEZA +
      colocar(foto.estaticos, x + PAD, y + CABEZA, interior, tamE, mapa.cajas) +
      PAD
    );
  };
  const pila = (x: number, y: number, w: number) => {
    let cursor = y + CABEZA;
    const interior = w - 2 * PAD;
    for (const marco of [...foto.pila].reverse()) {
      const alto =
        CABEZA +
        colocar(
          marco.cajas,
          x + 2 * PAD,
          cursor + CABEZA,
          interior - 2 * PAD,
          tam,
          mapa.cajas,
        ) +
        PAD;
      mapa.marcos.set(marco.id, {
        x: x + PAD,
        y: cursor,
        w: interior,
        h: alto,
      });
      cursor += alto + HUECO;
    }
    return Math.max(cursor - y, CABEZA + 44);
  };
  const monton = (x: number, y: number, w: number) => {
    let cursor = y + CABEZA;
    const interior = w - 2 * PAD;
    for (const bloque of foto.monton) {
      let cuerpo: number;
      if (bloque.cajas.length) {
        const cortas = bloque.cajas.every((c) => (c.valor?.length ?? 0) <= 4);
        const tamB = bloque.cajas.length > 1 && cortas ? ranura : tam;
        cuerpo = colocar(
          bloque.cajas,
          x + 2 * PAD,
          cursor + CABEZA,
          interior - 2 * PAD,
          tamB,
          mapa.cajas,
        );
      } else {
        const n = Math.min(MAX_BYTES, bloque.bytes);
        const porFila = Math.max(
          1,
          Math.floor((interior - 2 * PAD) / (CELDA + 2)),
        );
        mapa.bytes.set(
          bloque.id,
          Array.from({ length: n }, (_, k) => ({
            x: x + 2 * PAD + (k % porFila) * (CELDA + 2),
            y: cursor + CABEZA + Math.floor(k / porFila) * (CELDA + 2),
            w: CELDA,
            h: CELDA,
          })),
        );
        cuerpo = Math.ceil(n / porFila) * (CELDA + 2);
      }
      const alto = CABEZA + cuerpo + PAD;
      mapa.bloques.set(bloque.id, {
        x: x + PAD,
        y: cursor,
        w: interior,
        h: alto,
      });
      cursor += alto + HUECO;
    }
    return Math.max(cursor - y, CABEZA + 44);
  };

  if (angosto) {
    let y = 0;
    const apilar = (
      id: string,
      titulo: string,
      llenar: (x: number, y: number, w: number) => number,
    ) => {
      const h = llenar(0, y, ancho);
      zona(id, titulo, y, h, 0, ancho);
      y += h + HUECO;
    };
    if (conEstaticos) apilar("estatica", "Estática", estaticos);
    apilar("pila", "Pila", pila);
    if (conMonton) apilar("monton", "Montón", monton);
    mapa.alto = y - HUECO;
    return mapa;
  }

  let x = 0;
  const alturas: [string, string, number, number, number][] = [];
  const columna = (
    id: string,
    titulo: string,
    w: number,
    llenar: (x: number, y: number, w: number) => number,
  ) => {
    alturas.push([id, titulo, llenar(x, 0, w), x, w]);
    x += w + HUECO;
  };
  if (conEstaticos) columna("estatica", "Estática", columnas[0]!, estaticos);
  columna("pila", "Pila", columnas[1]!, pila);
  if (conMonton) columna("monton", "Montón", columnas[2]!, monton);
  const alto = Math.max(...alturas.map((a) => a[2]));
  for (const [id, titulo, , zx, w] of alturas) zona(id, titulo, 0, alto, zx, w);
  mapa.alto = alto;
  return mapa;
}

export function curva(a: Rect, b: Rect, angosto: boolean) {
  const cx = (r: Rect) => r.x + r.w / 2;
  const cy = (r: Rect) => r.y + r.h / 2;
  if (angosto && Math.abs(cy(a) - cy(b)) > a.h) {
    const baja = cy(b) > cy(a);
    const y1 = baja ? a.y + a.h : a.y;
    const y2 = baja ? b.y : b.y + b.h;
    const x1 = cx(a);
    const x2 = cx(b);
    return {
      d: `M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`,
      punta: { x: x2, y: y2 },
      angulo: baja ? 90 : -90,
    };
  }
  if (Math.abs(cx(a) - cx(b)) < (a.w + b.w) / 2) {
    const x1 = a.x;
    const x2 = b.x;
    const fuera = Math.max(4, Math.min(x1, x2) - 18);
    return {
      d: `M ${x1} ${cy(a)} C ${fuera} ${cy(a)}, ${fuera} ${cy(b)}, ${x2} ${cy(b)}`,
      punta: { x: x2, y: cy(b) },
      angulo: 0,
    };
  }
  const derecha = cx(b) > cx(a);
  const x1 = derecha ? a.x + a.w : a.x;
  const x2 = derecha ? b.x : b.x + b.w;
  const medio = (x1 + x2) / 2;
  return {
    d: `M ${x1} ${cy(a)} C ${medio} ${cy(a)}, ${medio} ${cy(b)}, ${x2} ${cy(b)}`,
    punta: { x: x2, y: cy(b) },
    angulo: derecha ? 0 : 180,
  };
}
