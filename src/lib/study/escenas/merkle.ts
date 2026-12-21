const K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

const rotar = (x: number, n: number) => (x >>> n) | (x << (32 - n));

export function sha256(texto: string) {
  const datos = new TextEncoder().encode(texto);
  const largo = ((datos.length + 9 + 63) >> 6) << 6;
  const bloque = new Uint8Array(largo);
  bloque.set(datos);
  bloque[datos.length] = 0x80;
  const vista = new DataView(bloque.buffer);
  vista.setUint32(largo - 4, datos.length * 8);
  vista.setUint32(largo - 8, Math.floor((datos.length * 8) / 2 ** 32));
  const h = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
    0x1f83d9ab, 0x5be0cd19,
  ];
  const w = new Int32Array(64);
  for (let inicio = 0; inicio < largo; inicio += 64) {
    for (let t = 0; t < 16; t++) w[t] = vista.getInt32(inicio + t * 4);
    for (let t = 16; t < 64; t++) {
      const a = w[t - 15]!;
      const b = w[t - 2]!;
      const s0 = rotar(a, 7) ^ rotar(a, 18) ^ (a >>> 3);
      const s1 = rotar(b, 17) ^ rotar(b, 19) ^ (b >>> 10);
      w[t] = (w[t - 16]! + s0 + w[t - 7]! + s1) | 0;
    }
    let [a, b, c, d, e, f, g, i] = h as [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    for (let t = 0; t < 64; t++) {
      const s1 = rotar(e, 6) ^ rotar(e, 11) ^ rotar(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (i + s1 + ch + K[t]! + w[t]!) | 0;
      const s0 = rotar(a, 2) ^ rotar(a, 13) ^ rotar(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (s0 + maj) | 0;
      i = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }
    h[0] = (h[0]! + a) | 0;
    h[1] = (h[1]! + b) | 0;
    h[2] = (h[2]! + c) | 0;
    h[3] = (h[3]! + d) | 0;
    h[4] = (h[4]! + e) | 0;
    h[5] = (h[5]! + f) | 0;
    h[6] = (h[6]! + g) | 0;
    h[7] = (h[7]! + i) | 0;
  }
  return h.map((v) => (v >>> 0).toString(16).padStart(8, "0")).join("");
}

export const corto = (texto: string) => sha256(texto).slice(0, 4);

export interface Funcion {
  hoja: (dato: string) => string;
  nodo: (izq: string, der: string) => string;
}

export const SHA: Funcion = {
  hoja: corto,
  nodo: (izq, der) => corto(izq + der),
};

export const CON_PREFIJO: Funcion = {
  hoja: (d) => corto(`0${d}`),
  nodo: (izq, der) => corto(`1${izq}${der}`),
};

export const JUGUETE: Funcion = {
  hoja: (d) => String(Number(d) % 100),
  nodo: (izq, der) => String((Number(izq) + Number(der)) % 100),
};

export function construir(datos: readonly string[], f: Funcion = SHA) {
  if (datos.length & (datos.length - 1) || !datos.length)
    throw new Error("el árbol de la clase tiene 2^k trozos");
  const niveles: string[][] = [datos.map(f.hoja)];
  while (niveles.at(-1)!.length > 1) {
    const abajo = niveles.at(-1)!;
    const arriba: string[] = [];
    for (let k = 0; k < abajo.length; k += 2)
      arriba.push(f.nodo(abajo[k]!, abajo[k + 1]!));
    niveles.push(arriba);
  }
  return niveles;
}

export const raizDe = (niveles: readonly (readonly string[])[]) =>
  niveles.at(-1)![0]!;

export interface Posicion {
  nivel: number;
  i: number;
}

export function caminoDe(n: number, i: number) {
  const ruta: Posicion[] = [];
  let k = i;
  for (let nivel = 0, m = n; m >= 1; nivel++, m >>= 1) {
    ruta.push({ nivel, i: k });
    k >>= 1;
  }
  return ruta;
}

export interface Hermano extends Posicion {
  hash: string;
  lado: "izq" | "der";
}

export function pruebaDe(
  niveles: readonly (readonly string[])[],
  i: number,
): Hermano[] {
  const prueba: Hermano[] = [];
  let k = i;
  for (let nivel = 0; nivel < niveles.length - 1; nivel++) {
    const otro = k ^ 1;
    prueba.push({
      nivel,
      i: otro,
      hash: niveles[nivel]![otro]!,
      lado: otro < k ? "izq" : "der",
    });
    k >>= 1;
  }
  return prueba;
}

export interface Subida {
  izq: string;
  der: string;
  resultado: string;
}

export function verificar(
  dato: string,
  prueba: readonly Hermano[],
  f: Funcion = SHA,
) {
  const hoja = f.hoja(dato);
  const subidas: Subida[] = [];
  let actual = hoja;
  for (const h of prueba) {
    const izq = h.lado === "izq" ? h.hash : actual;
    const der = h.lado === "izq" ? actual : h.hash;
    actual = f.nodo(izq, der);
    subidas.push({ izq, der, resultado: actual });
  }
  return { hoja, subidas, raiz: actual };
}

export interface Visita extends Posicion {
  igual: boolean;
}

export function diferencias(
  a: readonly (readonly string[])[],
  b: readonly (readonly string[])[],
) {
  const visitas: Visita[] = [];
  const hojas: number[] = [];
  const mirar = (nivel: number, i: number) => {
    const igual = a[nivel]![i] === b[nivel]![i];
    visitas.push({ nivel, i, igual });
    if (igual) return;
    if (nivel === 0) return void hojas.push(i);
    mirar(nivel - 1, 2 * i);
    mirar(nivel - 1, 2 * i + 1);
  };
  mirar(a.length - 1, 0);
  return { visitas, hojas };
}

export function buscarColision(objetivo: string, caracteres: number) {
  const meta = objetivo.slice(0, caracteres);
  for (let intentos = 1; ; intentos++)
    if (sha256(`falso-${intentos}`).startsWith(meta)) return intentos;
}

export function falsificarJuguete(datos: readonly string[], i: number) {
  const objetivo = raizDe(construir(datos, JUGUETE));
  const j = i ^ 1;
  for (let x = 0; x < 100; x++) {
    if (x === Number(datos[i]!) || x <= Number(datos[i]!)) continue;
    for (let y = 0; y < 100; y++) {
      const falso = [...datos];
      falso[i] = String(x);
      falso[j] = String(y);
      if (raizDe(construir(falso, JUGUETE)) === objetivo)
        return { x, y, raiz: objetivo };
    }
  }
  throw new Error("sin falsificación");
}

export interface MedidaMerkle {
  n: number;
  prueba: number;
  recalculados: number;
  comparados: number;
  guardados: number;
}

export function medirMerkle(tamanos: readonly number[]) {
  return tamanos.map((n): MedidaMerkle => {
    const datos = Array.from({ length: n }, (_, k) => `trozo ${k}`);
    const a = construir(datos);
    const i = (n * 5) >> 3;
    const otro = [...datos];
    otro[i] = "otro";
    const b = construir(otro);
    return {
      n,
      prueba: pruebaDe(a, i).length,
      recalculados: a.reduce(
        (s, nivel, k) => s + (nivel.some((h, j) => h !== b[k]![j]) ? 1 : 0),
        0,
      ),
      comparados: diferencias(a, b).visitas.length,
      guardados: a.reduce((s, nivel) => s + nivel.length, 0),
    };
  });
}

export type Tipo = "commit" | "carpeta" | "archivo";

export interface Objeto {
  hash: string;
  tipo: Tipo;
  nombre: string;
  apunta: readonly string[];
}

export class Objetos {
  readonly guardados = new Map<string, Objeto>();

  private guardar(
    tipo: Tipo,
    nombre: string,
    contenido: string,
    apunta: readonly string[],
  ) {
    const hash = corto(`${tipo} ${contenido}`);
    if (!this.guardados.has(hash))
      this.guardados.set(hash, { hash, tipo, nombre, apunta });
    return hash;
  }

  archivo(nombre: string, contenido: string) {
    return this.guardar("archivo", nombre, contenido, []);
  }

  carpeta(nombre: string, entradas: readonly (readonly [string, string])[]) {
    return this.guardar(
      "carpeta",
      nombre,
      entradas.map(([n, h]) => `${n}:${h}`).join(" "),
      entradas.map(([, h]) => h),
    );
  }

  commit(nombre: string, carpeta: string, padre?: string) {
    return this.guardar(
      "commit",
      nombre,
      `${carpeta} ${padre ?? ""}`,
      padre ? [carpeta, padre] : [carpeta],
    );
  }
}

export interface Bloque {
  numero: number;
  anterior: string;
  transacciones: readonly string[];
  raiz: string;
  hash: string;
}

export function encadenar(lotes: readonly (readonly string[])[]) {
  const cadena: Bloque[] = [];
  let anterior = "0000";
  lotes.forEach((transacciones, k) => {
    const raiz = raizDe(construir(transacciones));
    const hash = corto(`${anterior}${raiz}`);
    cadena.push({ numero: k + 1, anterior, transacciones, raiz, hash });
    anterior = hash;
  });
  return cadena;
}
