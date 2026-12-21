import { leerNumeros, type Lectura } from "./alg-entrada";
import type { PasoDeEscena } from "./alg-pregunta";
import { miles } from "./bfs";

export interface Complejo {
  re: number;
  im: number;
}

export const sumar = (a: Complejo, b: Complejo): Complejo => ({
  re: a.re + b.re,
  im: a.im + b.im,
});
export const restar = (a: Complejo, b: Complejo): Complejo => ({
  re: a.re - b.re,
  im: a.im - b.im,
});
export const multiplicar = (a: Complejo, b: Complejo): Complejo => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});
export const modulo = (z: Complejo) => Math.hypot(z.re, z.im);

export const raiz = (n: number, k = 1): Complejo => ({
  re: Math.cos((2 * Math.PI * k) / n),
  im: Math.sin((2 * Math.PI * k) / n),
});

const UNO: Complejo = { re: 1, im: 0 };
const real = (re: number): Complejo => ({ re, im: 0 });
const conjugado = (z: Complejo): Complejo => ({ re: z.re, im: -z.im });

const exponente = (k: number) =>
  [...String(k)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("");

function verNumero(v: number, decimales = 2) {
  const r = Number(v.toFixed(decimales)) + 0;
  const texto = String(Math.abs(r)).replace(".", ",");
  return r < 0 ? `−${texto}` : texto;
}

export function verComplejo(z: Complejo, decimales = 2, compacto = false) {
  const re = Number(z.re.toFixed(decimales)) + 0;
  const im = Number(z.im.toFixed(decimales)) + 0;
  if (im === 0) return verNumero(re, decimales);
  const parte =
    Math.abs(im) === 1 ? "i" : `${verNumero(Math.abs(im), decimales)}i`;
  if (re === 0) return im < 0 ? `−${parte}` : parte;
  const signo = im < 0 ? "−" : "+";
  const hueco = compacto ? "" : " ";
  return `${verNumero(re, decimales)}${hueco}${signo}${hueco}${parte}`;
}

export function verAjustado(z: Complejo, caracteres: number) {
  for (const d of [2, 1]) {
    const t = verComplejo(z, d, true);
    if (t.length <= caracteres) return t;
  }
  return verComplejo(z, 0, true);
}

export function verCrudo(v: number) {
  const fijo = Math.abs(v).toFixed(15).replace(/0+$/, "").replace(/\.$/, "");
  return `${v < 0 ? "−" : ""}${fijo.replace(".", ",")}`;
}

export type LecturaDos =
  { ok: true; a: number[]; b: number[] } | { ok: false; error: string };

const COEFICIENTE = { min: -9, max: 9 };

export const leerPolinomio = (texto: string): Lectura =>
  leerNumeros(texto, { ...COEFICIENTE, largoMin: 2, largoMax: 8 });

export function leerDosPolinomios(texto: string): LecturaDos {
  const partes = texto.split(";");
  if (partes.length !== 2)
    return {
      ok: false,
      error: "Separa A y B con un punto y coma: 1, 2; 3, 4.",
    };
  const limites = { ...COEFICIENTE, largoMin: 2, largoMax: 5 };
  const a = leerNumeros(partes[0]!, limites);
  if (!a.ok) return a;
  const b = leerNumeros(partes[1]!, limites);
  if (!b.ok) return b;
  return { ok: true, a: a.valores, b: b.valores };
}

export const leerNumerosEnteros = (texto: string): Lectura =>
  leerNumeros(texto, { min: 1, max: 9999, largoMin: 2, largoMax: 2 });

export function aceptarTamano(texto: string) {
  const n = Number(texto.trim());
  const potencia = Number.isInteger(n) && n > 0 && (n & (n - 1)) === 0;
  return potencia && n >= 16 && n <= 4096 ? n : undefined;
}

export const potenciaDeDos = (m: number) => {
  let n = 1;
  while (n < m) n *= 2;
  return n;
};

export function evaluar(a: readonly Complejo[], x: Complejo) {
  let valor = a[a.length - 1]!;
  let productos = 0;
  for (let k = a.length - 2; k >= 0; k -= 1) {
    valor = sumar(multiplicar(valor, x), a[k]!);
    productos += 1;
  }
  return { valor, productos };
}

export function multiplicarDirecto(
  a: readonly number[],
  b: readonly number[],
): number[] {
  const r = new Array<number>(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (r[i + j]! += x * y)));
  return r;
}

export interface Mariposa {
  m: number;
  base: number;
  k: number;
  t: Complejo;
  p: Complejo;
  i: Complejo;
  ti: Complejo;
  suma: Complejo;
  resta: Complejo;
}

export interface Vigia {
  operaciones: number;
  mariposas: number;
  alMariposa?: (m: Mariposa) => void;
}

export function fft(
  a: readonly Complejo[],
  w: Complejo,
  vigia?: Vigia,
  base = 0,
): Complejo[] {
  const n = a.length;
  if (n === 1) return [a[0]!];
  const w2 = multiplicar(w, w);
  if (vigia) vigia.operaciones += 6;
  const P = fft(
    a.filter((_, k) => k % 2 === 0),
    w2,
    vigia,
    base,
  );
  const I = fft(
    a.filter((_, k) => k % 2 === 1),
    w2,
    vigia,
    base + n / 2,
  );
  const r = new Array<Complejo>(n);
  let t = UNO;
  for (let k = 0; k < n / 2; k += 1) {
    const ti = multiplicar(t, I[k]!);
    r[k] = sumar(P[k]!, ti);
    r[k + n / 2] = restar(P[k]!, ti);
    if (vigia) {
      vigia.operaciones += 16;
      vigia.mariposas += 1;
      vigia.alMariposa?.({
        m: n,
        base,
        k,
        t,
        p: P[k]!,
        i: I[k]!,
        ti,
        suma: r[k]!,
        resta: r[k + n / 2]!,
      });
    }
    t = multiplicar(t, w);
  }
  return r;
}

const rellenar = (a: readonly number[], n: number): number[] => {
  const r = new Array<number>(n).fill(0);
  a.forEach((v, k) => (r[k % n]! += v));
  return r;
};

function plan(a: readonly number[], b: readonly number[], n: number) {
  const w = raiz(n);
  const fa = fft(rellenar(a, n).map(real), w);
  const fb = fft(rellenar(b, n).map(real), w);
  const c = fa.map((z, k) => multiplicar(z, fb[k]!));
  const crudo = fft(c, conjugado(w));
  return { fa, fb, c, crudo, dividido: crudo.map((z) => z.re / n) };
}

export function multiplicarConFft(
  a: readonly number[],
  b: readonly number[],
): number[] {
  const largo = a.length + b.length - 1;
  return plan(a, b, potenciaDeDos(largo))
    .dividido.slice(0, largo)
    .map((v) => Math.round(v) + 0);
}

export function interpolar(xs: readonly number[], ys: readonly number[]) {
  const r = new Array<number>(xs.length).fill(0);
  xs.forEach((xi, i) => {
    let base = [1];
    let denominador = 1;
    xs.forEach((xj, j) => {
      if (j === i) return;
      const siguiente = new Array<number>(base.length + 1).fill(0);
      base.forEach((c, k) => {
        siguiente[k + 1]! += c;
        siguiente[k]! -= c * xj;
      });
      base = siguiente;
      denominador *= xi - xj;
    });
    base.forEach((c, k) => (r[k]! += (c * ys[i]!) / denominador));
  });
  return r;
}

export const enPunto = (c: readonly number[], x: number) =>
  c.reduceRight((acumulado, v) => acumulado * x + v, 0);

export function verPolinomio(c: readonly number[]) {
  const terminos = c.flatMap((v, k) => {
    if (v === 0) return [];
    const abs = Math.abs(v);
    const letra = k === 0 ? "" : k === 1 ? "x" : `x${exponente(k)}`;
    return [{ v, texto: k > 0 && abs === 1 ? letra : `${abs}${letra}` }];
  });
  if (terminos.length === 0) return "0";
  return terminos
    .map((t, i) =>
      i === 0
        ? `${t.v < 0 ? "−" : ""}${t.texto}`
        : `${t.v < 0 ? "−" : "+"} ${t.texto}`,
    )
    .join(" ");
}

const sinRepetir = (opciones: readonly string[]) => [...new Set(opciones)];

export type FaseCuadricula = "inicio" | "celda" | "fin" | "acarrea";

export interface PasoCuadricula extends PasoDeEscena {
  fase: FaseCuadricula;
  a: readonly number[];
  b: readonly number[];
  r: readonly number[];
  hechas: number;
  i?: number;
  j?: number;
  caja?: number;
  lleva?: number;
  digitos?: readonly number[];
  resultado?: string;
}

export function trazarColegio(
  a: readonly number[],
  b: readonly number[],
): PasoCuadricula[] {
  const r = new Array<number>(a.length + b.length - 1).fill(0);
  const usada = new Array<boolean>(r.length).fill(false);
  const pasos: PasoCuadricula[] = [
    {
      fase: "inicio",
      a,
      b,
      r: [...r],
      hechas: 0,
      texto: `r tiene ${a.length} + ${b.length} − 1 = ${r.length} casillas, todas en cero. Cada fila es un coeficiente de A y cada columna uno de B.`,
    },
  ];
  let preguntada = false;
  let hechas = 0;
  a.forEach((x, i) =>
    b.forEach((y, j) => {
      const producto = x * y;
      const antes = r[i + j]!;
      if (usada[i + j] && !preguntada) {
        preguntada = true;
        pasos.at(-1)!.pregunta = {
          texto: `Sigue a[${i}] × b[${j}] = ${producto}, y cae en r[${i + j}], que ya tiene ${antes}. ¿Cuánto quedará en r[${i + j}]?`,
          opciones: sinRepetir([
            String(producto),
            String(antes),
            String(antes + producto),
          ]),
          respuesta: String(antes + producto),
          pista: "Lo que cae en una casilla se suma a lo que ya había.",
        };
      }
      r[i + j] = antes + producto;
      usada[i + j] = true;
      hechas += 1;
      pasos.push({
        fase: "celda",
        a,
        b,
        r: [...r],
        hechas,
        i,
        j,
        texto: `a[${i}] × b[${j}] = ${x} × ${y} = ${producto}. Cae en r[${i} + ${j}] = r[${i + j}], que queda en ${r[i + j]}.`,
      });
    }),
  );
  pasos.push({
    fase: "fin",
    a,
    b,
    r: [...r],
    hechas,
    texto: `${hechas} productos para ${a.length} y ${b.length} coeficientes. Cada casilla de r es la suma de una diagonal de la cuadrícula.`,
  });
  return pasos;
}

const cifras = (x: number) => [...String(x)].reverse().map(Number);

export function trazarEnteros(x: number, y: number): PasoCuadricula[] {
  const pasos = trazarColegio(cifras(x), cifras(y));
  const { a, b, r, hechas } = pasos.at(-1)!;
  const digitos: number[] = [];
  let lleva = 0;
  r.forEach((v, caja) => {
    const total = v + lleva;
    const digito = total % 10;
    digitos.push(digito);
    const antes = lleva;
    lleva = Math.floor(total / 10);
    pasos.push({
      fase: "acarrea",
      a,
      b,
      r,
      hechas,
      caja,
      lleva,
      digitos: [...digitos],
      texto:
        antes > 0
          ? `r[${caja}] = ${v}, más ${antes} que venían: ${total}. Queda ${digito} y se llevan ${lleva}.`
          : `r[${caja}] = ${v}. Queda ${digito} y se llevan ${lleva}.`,
    });
  });
  const resultado =
    `${lleva > 0 ? lleva : ""}${[...digitos].reverse().join("")}`.replace(
      /^0+(?=\d)/,
      "",
    );
  pasos.push({
    fase: "fin",
    a,
    b,
    r,
    hechas,
    digitos,
    lleva: 0,
    resultado,
    texto: `${x} × ${y} = ${resultado}. Multiplicar enteros enormes es este mismo bucle, más el acarreo.`,
  });
  return pasos;
}

export interface FilaValores {
  punto: number;
  a?: number;
  b?: number;
  c?: number;
}

export interface PasoValores extends PasoDeEscena {
  fase: "inicio" | "evalua-a" | "evalua-b" | "multiplica" | "fin";
  a: readonly number[];
  b: readonly number[];
  producto: readonly number[];
  puntos: readonly number[];
  filas: readonly FilaValores[];
  activa?: number;
  productosEvaluar: number;
  productosMultiplicar: number;
}

export function trazarValores(
  a: readonly number[],
  b: readonly number[],
): PasoValores[] {
  const producto = multiplicarDirecto(a, b);
  const puntos = producto.map((_, k) => k);
  const filas: FilaValores[] = puntos.map((punto) => ({ punto }));
  let productosEvaluar = 0;
  let productosMultiplicar = 0;
  const pasos: PasoValores[] = [];
  const foto = (fase: PasoValores["fase"], texto: string, activa?: number) =>
    pasos.push({
      fase,
      a,
      b,
      producto,
      puntos,
      filas: filas.map((f) => ({ ...f })),
      productosEvaluar,
      productosMultiplicar,
      texto,
      ...(activa === undefined ? {} : { activa }),
    });
  foto(
    "inicio",
    `El producto tendrá ${puntos.length} coeficientes, así que se acuerdan ${puntos.length} puntos: ${puntos.join(", ")}. A y B se guardan por lo que valen ahí.`,
  );
  const columna = (nombre: "a" | "b", coeficientes: readonly number[]) => {
    const fase = nombre === "a" ? "evalua-a" : "evalua-b";
    puntos.forEach((p, k) => {
      const { valor, productos } = evaluar(coeficientes.map(real), real(p));
      filas[k]![nombre] = valor.re;
      productosEvaluar += productos;
      foto(
        fase,
        `${nombre.toUpperCase()}(${p}) = ${valor.re}: ${productos} ${productos === 1 ? "producto" : "productos"} para evaluar un punto.`,
        k,
      );
    });
  };
  columna("a", a);
  columna("b", b);
  puntos.forEach((p, k) => {
    const f = filas[k]!;
    if (k === 0)
      pasos.at(-1)!.pregunta = {
        texto: `A(${p}) = ${f.a} y B(${p}) = ${f.b}. ¿Cuánto vale el producto en ${p}?`,
        opciones: sinRepetir([
          String(f.a! * f.b!),
          String(f.a! + f.b!),
          String(f.a! - f.b!),
        ]),
        respuesta: String(f.a! * f.b!),
        pista:
          "El producto en un punto es, por definición, el valor de A por el valor de B en ese punto.",
      };
    f.c = f.a! * f.b!;
    productosMultiplicar += 1;
    foto(
      "multiplica",
      `En ${p}: ${f.a} × ${f.b} = ${f.c}. Un solo producto, sin mirar los demás puntos.`,
      k,
    );
  });
  foto(
    "fin",
    `La curva dorada es el producto calculado por coeficientes, y pasa por los ${puntos.length} puntos. Multiplicar costó ${productosMultiplicar} productos; evaluar, ${productosEvaluar}.`,
  );
  return pasos;
}

export interface PasoPuntos extends PasoDeEscena {
  producto: readonly number[];
  puntos: readonly number[];
  valores: readonly number[];
  k: number;
  curva: readonly number[];
  coincide: boolean;
}

export function trazarPuntos(
  a: readonly number[],
  b: readonly number[],
): PasoPuntos[] {
  const producto = multiplicarDirecto(a, b);
  const n = producto.length;
  const puntos = producto.map((_, k) => k);
  const valores = puntos.map((p) => enPunto(producto, p));
  const pasos: PasoPuntos[] = [
    {
      producto,
      puntos,
      valores,
      k: 0,
      curva: [],
      coincide: false,
      texto: `El producto tiene ${n} coeficientes. Ve sumando puntos y mira cuándo la curva que pasa por ellos deja de ser otra.`,
    },
  ];
  for (let k = 1; k <= n; k += 1) {
    const curva = interpolar(puntos.slice(0, k), valores.slice(0, k));
    const coincide = producto.every(
      (c, j) => Math.abs(c - (curva[j] ?? 0)) < 1e-6,
    );
    pasos.push({
      producto,
      puntos,
      valores,
      k,
      curva,
      coincide,
      texto: coincide
        ? `Con ${k} puntos solo cabe una curva de ${n} coeficientes: es el producto.`
        : `Con ${k} ${k === 1 ? "punto" : "puntos"} la curva pasa por ellos, pero es otra: faltan datos.`,
    });
  }
  pasos[1]!.pregunta = {
    texto: "¿Con cuántos puntos la curva será el producto de verdad?",
    opciones: sinRepetir([String(n - 1), String(n), String(n + 1)]),
    respuesta: String(n),
    pista: `El producto tiene ${n} coeficientes, y cada punto fija uno.`,
  };
  return pasos;
}

export interface Comprobacion {
  x: number;
  p: number;
  i: number;
  mas: number;
  menos: number;
}

export interface PasoDividir extends PasoDeEscena {
  a: readonly number[];
  n: number;
  nivel: number;
  ordenes: readonly (readonly number[])[];
  bloque: number;
  comprobacion?: Comprobacion;
}

function partirFila(orden: readonly number[], bloque: number) {
  const r: number[] = [];
  for (let b = 0; b < orden.length; b += bloque) {
    const trozo = orden.slice(b, b + bloque);
    r.push(...trozo.filter((_, k) => k % 2 === 0));
    r.push(...trozo.filter((_, k) => k % 2 === 1));
  }
  return r;
}

export function trazarDividir(entrada: readonly number[]): PasoDividir[] {
  const n = potenciaDeDos(Math.max(2, entrada.length));
  const a = rellenar(entrada, n);
  const niveles = Math.log2(n);
  const lista = (paridad: number) =>
    a
      .map((_, k) => k)
      .filter((k) => k % 2 === paridad)
      .map((k) => `a[${k}]`)
      .join(", ");
  const pasos: PasoDividir[] = [
    {
      a,
      n,
      nivel: 0,
      ordenes: [a.map((_, k) => k)],
      bloque: n,
      texto: `${n} coeficientes en su orden. Se separan en dos polinomios: P con las posiciones pares e I con las impares.`,
      pregunta: {
        texto: "¿Qué coeficientes forman P?",
        opciones: [lista(0), lista(1)],
        respuesta: lista(0),
        pista: "P se queda con las posiciones pares: 0, 2, 4…",
      },
    },
  ];
  const P = a.filter((_, k) => k % 2 === 0);
  const I = a.filter((_, k) => k % 2 === 1);
  const x = 2;
  const comprobacion: Comprobacion = {
    x,
    p: enPunto(P, x * x),
    i: enPunto(I, x * x),
    mas: enPunto(a, x),
    menos: enPunto(a, -x),
  };
  const ordenes = [a.map((_, k) => k)];
  for (let nivel = 1; nivel <= niveles; nivel += 1) {
    const bloque = n / 2 ** (nivel - 1);
    ordenes.push(partirFila(ordenes.at(-1)!, bloque));
    const queda = bloque / 2;
    pasos.push({
      a,
      n,
      nivel,
      ordenes: ordenes.map((o) => [...o]),
      bloque: queda,
      comprobacion,
      texto:
        queda === 1
          ? "Cada coeficiente quedó solo. Un polinomio de un coeficiente vale lo mismo en cualquier punto: ya no hay nada que dividir."
          : `Cada bloque se parte en pares e impares: ahora son ${n / queda} bloques de ${queda}.`,
    });
  }
  return pasos;
}

export interface Pieza {
  k: number;
  giros: number;
  radio: number;
  etiqueta: string;
}

export interface PasoCirculo extends PasoDeEscena {
  fase:
    "inicio" | "potencia" | "vuelve" | "pares" | "cuadra" | "atasco" | "fin";
  n: number;
  piezas: readonly Pieza[];
  escala: number;
  visibles: number;
  distintos: number;
  nivel: number;
  mundo?: "reales" | "complejos";
  activa?: number;
  valor?: Complejo;
  pares?: readonly (readonly [number, number])[];
  atascado?: boolean;
}

const distintosDe = (valores: readonly Complejo[]) =>
  new Set(
    valores.map((z) =>
      `${z.re.toFixed(6)}|${z.im.toFixed(6)}`.replaceAll(
        "-0.000000",
        "0.000000",
      ),
    ),
  ).size;

export const verGrados = (g: number) => `${verNumero(g, 1)}°`;

export function trazarPotencias(n: number): PasoCirculo[] {
  const w = raiz(n);
  const piezas: Pieza[] = Array.from({ length: n }, (_, k) => ({
    k,
    giros: k / n,
    radio: 1,
    etiqueta: `ω${exponente(k)}`,
  }));
  const base = { n, piezas, escala: 1, distintos: n, nivel: 0 };
  const pasos: PasoCirculo[] = [];
  let z = UNO;
  for (let k = 0; k < n; k += 1) {
    pasos.push({
      ...base,
      fase: "potencia",
      visibles: k + 1,
      activa: k,
      valor: z,
      texto:
        k === 0
          ? `ω⁰ = 1, el punto de partida. n = ${n} reparte la vuelta en ${n} partes de ${verGrados(360 / n)}.`
          : `ω${exponente(k)} = ${verComplejo(z)}: multiplicar por ω giró el punto ${verGrados(360 / n)} más. Sigue a distancia 1 del centro.`,
    });
    z = multiplicar(z, w);
  }
  if (n >= 4)
    pasos[1]!.pregunta = {
      texto: `ω está a ${verGrados(360 / n)}. ¿En qué ángulo caerá ω²?`,
      opciones: sinRepetir([
        verGrados(360 / n),
        verGrados(720 / n),
        verGrados((360 / n) ** 2),
      ]),
      respuesta: verGrados(720 / n),
      pista: "Multiplicar por ω suma su ángulo, y ω² es ω × ω.",
    };
  pasos.push({
    ...base,
    fase: "vuelve",
    visibles: n,
    activa: 0,
    valor: z,
    texto: `ω${exponente(n)} = ${verComplejo(z)}: tras ${n} giros se vuelve al 1. Por eso son raíces n-ésimas de la unidad.`,
  });
  const pares: [number, number][] = [];
  for (let k = 0; k < n / 2 && n % 2 === 0; k += 1) pares.push([k, k + n / 2]);
  pasos.push({
    ...base,
    fase: "pares",
    visibles: n,
    pares,
    texto:
      n % 2 === 0
        ? `Media vuelta es un signo menos: ω^(k + ${n / 2}) = −ω^k. Los ${n} puntos vienen en ${n / 2} pares opuestos.`
        : `Con n = ${n} impar nadie tiene opuesto. Por eso se pide una potencia de 2.`,
  });
  return pasos;
}

export function trazarCuadrar(n: number): PasoCirculo[] {
  let valores = Array.from({ length: n }, (_, k) => raiz(n, k));
  let nivel = 0;
  const piezas = (): Pieza[] =>
    valores.map((_, k) => ({
      k,
      giros: (k * 2 ** nivel) / n,
      radio: 1,
      etiqueta: `ω${exponente(k)}`,
    }));
  const foto = (
    fase: PasoCirculo["fase"],
    texto: string,
    extra: Partial<PasoCirculo> = {},
  ): PasoCirculo => ({
    fase,
    n,
    piezas: piezas(),
    escala: 1,
    visibles: n,
    distintos: distintosDe(valores),
    nivel,
    texto,
    ...extra,
  });
  const pasos = [
    foto(
      "inicio",
      `${n} puntos distintos. Elevar al cuadrado un número de módulo 1 dobla su ángulo: mira adónde va cada uno.`,
    ),
  ];
  while (distintosDe(valores) > 1) {
    const d = distintosDe(valores);
    if (d % 2 === 1) {
      pasos.push(
        foto(
          "fin",
          `${d} puntos, un número impar: no vienen en pares opuestos y cuadrar solo los baraja. Con n = ${n} la división se atasca aquí.`,
          { atascado: true },
        ),
      );
      return pasos;
    }
    const ultimo = pasos.at(-1)!;
    if (nivel === 0)
      ultimo.pregunta = {
        texto: `Hay ${d} puntos en pares opuestos. ¿Cuántos puntos distintos quedarán al cuadrar?`,
        opciones: sinRepetir([String(d), String(d / 2), "1"]),
        respuesta: String(d / 2),
        pista:
          "x y −x tienen el mismo cuadrado: cada par cae en un solo punto.",
      };
    valores = valores.map((z) => multiplicar(z, z));
    nivel += 1;
    const quedan = distintosDe(valores);
    pasos.push(
      foto(
        "cuadra",
        quedan === 1
          ? "Todos cayeron en el 1. Este es el fondo de la recursión."
          : `Cada par opuesto cayó en un solo punto: ${d} → ${quedan}. Son las raíces de tamaño ${quedan}, y vuelven a venir en pares.`,
      ),
    );
  }
  pasos.push(
    foto(
      "fin",
      `${n} puntos en ${nivel} cuadrados. Evaluar en ${n} puntos se reduce a evaluar en ${n / 2}, luego en ${Math.max(1, n / 4)}…: una mitad por nivel, como en una búsqueda binaria.`,
    ),
  );
  return pasos;
}

export function trazarOpuestos(x: number, y: number): PasoCirculo[] {
  const pieza = (k: number, giros: number, radio: number): Pieza => {
    const z = raiz(1, giros);
    return {
      k,
      giros,
      radio,
      etiqueta: verComplejo({ re: z.re * radio, im: z.im * radio }),
    };
  };
  const reales = [
    pieza(0, 0, x),
    pieza(1, 0.5, x),
    pieza(2, 0, y),
    pieza(3, 0.5, y),
  ];
  const complejos = [
    pieza(0, 0, 1),
    pieza(1, 0.5, 1),
    pieza(2, 0.25, 1),
    pieza(3, 0.75, 1),
  ];
  const cuadrar = (p: readonly Pieza[]) =>
    p.map((q) => pieza(q.k, q.giros * 2, q.radio ** 2));
  const puntosDe = (p: readonly Pieza[]) =>
    distintosDe(
      p.map((q) => {
        const z = raiz(1, q.giros);
        return { re: z.re * q.radio, im: z.im * q.radio };
      }),
    );
  const foto = (
    mundo: "reales" | "complejos",
    fase: PasoCirculo["fase"],
    piezas: readonly Pieza[],
    nivel: number,
    texto: string,
    extra: Partial<PasoCirculo> = {},
  ): PasoCirculo => ({
    fase,
    mundo,
    n: 4,
    piezas,
    escala: Math.max(...piezas.map((q) => q.radio)),
    visibles: 4,
    distintos: puntosDe(piezas),
    nivel,
    texto,
    ...extra,
  });
  const r1 = cuadrar(reales);
  const r2 = cuadrar(r1);
  const c1 = cuadrar(complejos);
  const c2 = cuadrar(c1);
  return [
    foto(
      "reales",
      "inicio",
      reales,
      0,
      `Cuatro puntos en dos pares opuestos: ${x} y −${x}, ${y} y −${y}. Con A(x) y A(−x) basta evaluar P e I en ${x * x} y en ${y * y}. Para repetir el truco, esos dos también tendrían que ser opuestos.`,
      {
        pares: [
          [0, 1],
          [2, 3],
        ],
        pregunta: {
          texto: "Al cuadrar, ¿seguirán viniendo en pares opuestos?",
          opciones: ["Sí", "No"],
          respuesta: "No",
          pista: "Piensa en el signo de un cuadrado: ¿puede ser negativo?",
        },
      },
    ),
    foto(
      "reales",
      "cuadra",
      r1,
      1,
      `Quedan ${x * x} y ${y * y}: la mitad de puntos, pero los dos a la derecha del cero. Ninguno es el opuesto del otro.`,
    ),
    foto(
      "reales",
      "atasco",
      r2,
      2,
      `Al cuadrar otra vez siguen siendo dos: ${r2[0]!.radio} y ${r2[2]!.radio}. Un cuadrado nunca es negativo, y con números reales la división se atasca aquí.`,
    ),
    foto(
      "complejos",
      "inicio",
      complejos,
      0,
      "Ahora arriba y abajo también son lugares. i es un número con i² = −1, y −i su opuesto. Cuatro puntos en dos pares: 1 y −1, i y −i.",
      {
        pares: [
          [0, 1],
          [2, 3],
        ],
      },
    ),
    foto(
      "complejos",
      "cuadra",
      c1,
      1,
      "1² = 1 y (−1)² = 1; i² = −1 y (−i)² = −1. Quedan 1 y −1: otro par opuesto.",
      { pares: [[0, 2]] },
    ),
    foto(
      "complejos",
      "cuadra",
      c2,
      2,
      "Un cuadrado más y queda el 1. El truco se repitió en cada nivel, que es justo lo que los reales no podían dar.",
    ),
  ];
}

export interface PasoCancela extends PasoDeEscena {
  fase: "inicio" | "flecha" | "cierra";
  n: number;
  d: number;
  camino: readonly Complejo[];
  suma: Complejo;
}

export function trazarCancelan(n: number): PasoCancela[] {
  const difs = n > 2 ? [1, 2, 0] : [1, 0];
  const pasos: PasoCancela[] = [];
  difs.forEach((d, turno) => {
    const camino: Complejo[] = [{ re: 0, im: 0 }];
    let suma: Complejo = camino[0]!;
    pasos.push({
      fase: "inicio",
      n,
      d,
      camino: [...camino],
      suma,
      texto:
        d === 0
          ? `d = 0: la celda de la diagonal. Cada flecha es ω⁰ = 1.`
          : `d = ${d}: una celda fuera de la diagonal. Se suman ω^(k × ${d}) para k de 0 a ${n - 1}, flecha tras flecha.`,
    });
    for (let k = 0; k < n; k += 1) {
      suma = sumar(suma, raiz(n, k * d));
      camino.push(suma);
      const ultima = k === n - 1;
      pasos.push({
        fase: ultima ? "cierra" : "flecha",
        n,
        d,
        camino: [...camino],
        suma,
        texto: !ultima
          ? `Flecha ${k + 1} de ${n}: suma ${verComplejo(raiz(n, k * d))} y el total va en ${verComplejo(suma)}.`
          : d === 0
            ? `Las ${n} flechas apuntan igual: la suma es ${verComplejo(suma)}. Por eso al final se divide entre n.`
            : `La última flecha vuelve al origen: la suma es ${verComplejo(suma)}. Las flechas se reparten por el círculo y se cancelan.`,
      });
    }
    if (turno === difs.length - 2)
      pasos.at(-1)!.pregunta = {
        texto: `Si todas las flechas fueran ω⁰ = 1 (d = 0), ¿cuánto sumarían?`,
        opciones: sinRepetir(["0", "1", String(n)]),
        respuesta: String(n),
        pista: `Son ${n} flechas iguales, en fila.`,
      };
  });
  return pasos;
}

export type FaseRed = "inicio" | "gira" | "mariposa" | "fin" | "divide";

export interface PasoRed extends PasoDeEscena {
  fase: FaseRed;
  n: number;
  w: Complejo;
  columnas: readonly (readonly (Complejo | undefined)[])[];
  entrada: readonly Complejo[];
  actual?: Mariposa;
  hechas: number;
  total: number;
  directo: number;
}

function correrRed(
  entrada: readonly Complejo[],
  w: Complejo,
  detalle: boolean,
  textoFin: string,
): PasoRed[] {
  const n = entrada.length;
  const niveles = Math.log2(n);
  const columnas: (Complejo | undefined)[][] = Array.from(
    { length: niveles + 1 },
    () => new Array<Complejo | undefined>(n).fill(undefined),
  );
  const ordenes: number[] = [];
  for (let k = 0; k < n; k += 1) {
    let r = 0;
    for (let b = 0; b < niveles; b += 1)
      if (k & (1 << b)) r |= 1 << (niveles - 1 - b);
    ordenes.push(r);
  }
  ordenes.forEach((o, pos) => (columnas[0]![pos] = entrada[o]));
  const total = (n / 2) * niveles;
  let directo = 0;
  for (let k = 0; k < n; k += 1) {
    let x = UNO;
    for (let j = 0; j < k; j += 1) x = multiplicar(x, w);
    directo += evaluar(entrada, x).productos;
  }
  const foto = (
    fase: FaseRed,
    hechas: number,
    texto: string,
    actual?: Mariposa,
  ): PasoRed => ({
    fase,
    n,
    w,
    columnas: columnas.map((c) => [...c]),
    entrada,
    hechas,
    total,
    directo,
    texto,
    ...(actual ? { actual } : {}),
  });
  const pasos: PasoRed[] = [
    foto(
      "inicio",
      0,
      `La primera columna son los ${n} valores ya separados por pares e impares. Cada bloque de tamaño 1 es su propio valor.`,
    ),
  ];
  let hechas = 0;
  const vigia: Vigia = {
    operaciones: 0,
    mariposas: 0,
    alMariposa: (m) => {
      const t = verComplejo(m.t);
      const c = Math.log2(m.m);
      if (m.m === n && m.k === 1) {
        const opciones = sinRepetir([
          verComplejo(m.suma),
          verComplejo(m.resta),
          verComplejo(sumar(m.p, m.i)),
        ]);
        if (opciones.length > 1 && !pasos.some((p) => p.pregunta))
          pasos.at(-1)!.pregunta = {
            texto: `Sigue la mariposa con P = ${verComplejo(m.p)}, t = ${t} e I = ${verComplejo(m.i)}. ¿Cuánto vale P + t × I?`,
            opciones,
            respuesta: verComplejo(m.suma),
            pista:
              "Primero gira I multiplicándolo por t, y después súmalo a P.",
          };
      }
      hechas += 1;
      if (detalle)
        pasos.push(
          foto(
            "gira",
            hechas - 1,
            `Bloque de ${m.m}, k = ${m.k}. t = ${t} gira I = ${verComplejo(m.i)} hasta ${verComplejo(m.ti)}. Este es el único producto de la mariposa.`,
            m,
          ),
        );
      columnas[c]![m.base + m.k] = m.suma;
      columnas[c]![m.base + m.k + m.m / 2] = m.resta;
      pasos.push(
        foto(
          "mariposa",
          hechas,
          `${verComplejo(m.p)} + ${verComplejo(m.ti)} = ${verComplejo(m.suma)}, y ${verComplejo(m.p)} − ${verComplejo(m.ti)} = ${verComplejo(m.resta)}. Dos resultados opuestos alrededor de P.`,
          m,
        ),
      );
    },
  };
  fft(entrada, w, vigia);
  pasos.push(foto("fin", hechas, textoFin));
  return pasos;
}

export function trazarRed(
  entrada: readonly number[],
  detalle = false,
): PasoRed[] {
  const n = potenciaDeDos(Math.max(2, entrada.length));
  const a = rellenar(entrada, n).map(real);
  return correrRed(
    a,
    raiz(n),
    detalle,
    `Listo: la última columna son los valores del polinomio en las ${n} raíces. El punto ω^k está en la posición k.`,
  );
}

export function trazarInversa(a: readonly number[], b: readonly number[]) {
  const n = potenciaDeDos(a.length + b.length - 1);
  const { c } = plan(a, b, n);
  const pasos = correrRed(
    c,
    conjugado(raiz(n)),
    false,
    `La misma red, con ω⁻¹ = ${verComplejo(conjugado(raiz(n)))}. Todavía sobra un factor: cada coeficiente salió multiplicado por ${n}.`,
  );
  const ultimo = pasos.at(-1)!;
  const columnas = ultimo.columnas.map((col, k) =>
    k === ultimo.columnas.length - 1
      ? col.map((z) => (z ? { re: z.re / n, im: z.im / n } : z))
      : col,
  );
  const coeficientes = columnas.at(-1)!;
  pasos.push({
    ...ultimo,
    fase: "divide",
    columnas,
    texto: `Al dividir entre ${n} quedan los coeficientes: ${coeficientes.map((z) => verComplejo(z!)).join(", ")}.`,
  });
  return pasos;
}

export interface FilaPlan {
  punto: Complejo;
  a?: Complejo;
  b?: Complejo;
  c?: Complejo;
}

export interface Envuelto {
  de: number;
  a: number;
  valor: number;
}

export interface PasoPlan extends PasoDeEscena {
  fase:
    | "tamano"
    | "evalua-a"
    | "evalua-b"
    | "multiplica"
    | "interpola"
    | "divide"
    | "fin";
  n: number;
  minimo: number;
  filas: readonly FilaPlan[];
  activa?: number;
  crudo?: readonly number[];
  coeficientes?: readonly number[];
  exacto: readonly number[];
  bien?: boolean;
  envueltos: readonly Envuelto[];
}

const iguales = (a: readonly number[], b: readonly number[]) =>
  Array.from({ length: Math.max(a.length, b.length) }).every(
    (_, k) => (a[k] ?? 0) === (b[k] ?? 0),
  );

export function trazarPlan(
  a: readonly number[],
  b: readonly number[],
  tamano?: number,
  preguntarTamano = false,
): PasoPlan[] {
  const minimo = a.length + b.length - 1;
  const n = tamano ?? potenciaDeDos(minimo);
  const { fa, fb, c, crudo, dividido } = plan(a, b, n);
  const exacto = multiplicarDirecto(a, b);
  const envueltos = exacto.flatMap((valor, de) =>
    de >= n && valor !== 0 ? [{ de, a: de % n, valor }] : [],
  );
  const filas: FilaPlan[] = fa.map((_, k) => ({ punto: raiz(n, k) }));
  const base = { n, minimo, exacto, envueltos };
  const pasos: PasoPlan[] = [];
  const foto = (
    fase: PasoPlan["fase"],
    texto: string,
    extra: Partial<PasoPlan> = {},
  ) =>
    pasos.push({
      ...base,
      fase,
      filas: filas.map((f) => ({ ...f })),
      texto,
      ...extra,
    });
  foto(
    "tamano",
    n >= minimo
      ? `El producto tiene ${a.length} + ${b.length} − 1 = ${minimo} coeficientes. La primera potencia de 2 que alcanza es n = ${n}, y A y B se rellenan con ceros.`
      : `El producto tiene ${minimo} coeficientes y aquí se usan n = ${n} puntos. Sigue el plan como si nada.`,
  );
  fa.forEach((z, k) => (filas[k]!.a = z));
  foto("evalua-a", "Una transformada: A ya está evaluado en todas las raíces.");
  fb.forEach((z, k) => (filas[k]!.b = z));
  foto("evalua-b", "Otra transformada para B, en los mismos puntos.");
  c.forEach((z, k) => {
    const f = filas[k]!;
    if (k === 1 && !preguntarTamano) {
      const opciones = sinRepetir(
        [
          z,
          { re: f.a!.re * f.b!.re, im: f.a!.im * f.b!.im },
          {
            re: f.a!.re * f.b!.re + f.a!.im * f.b!.im,
            im: f.a!.re * f.b!.im + f.a!.im * f.b!.re,
          },
        ].map((v) => verComplejo(v)),
      );
      if (opciones.length > 1)
        pasos.at(-1)!.pregunta = {
          texto: `En este punto, A vale ${verComplejo(f.a!)} y B vale ${verComplejo(f.b!)}. ¿Cuánto vale el producto?`,
          opciones,
          respuesta: verComplejo(z),
          pista:
            "Multiplica término a término y recuerda que i × i = −1: el producto de las partes con i pasa con signo cambiado a la parte sin i.",
        };
    }
    f.c = z;
    foto(
      "multiplica",
      `${verComplejo(f.a!)} por ${verComplejo(f.b!)} da ${verComplejo(z)}. Un producto, sin tocar las otras filas.`,
      { activa: k },
    );
  });
  const crudos = crudo.map((z) => z.re);
  if (preguntarTamano) {
    pasos.at(-1)!.pregunta = {
      texto: `El producto tiene ${minimo} coeficientes y n = ${n}. ¿Saldrá bien?`,
      opciones: ["Sí", "No"],
      respuesta: n >= minimo ? "Sí" : "No",
      pista: "Con menos puntos que coeficientes faltan datos, y nada avisa.",
    };
  }
  foto(
    "interpola",
    `La inversa vuelve a coeficientes, todavía multiplicados por ${n}.`,
    { crudo: crudos },
  );
  const coeficientes = dividido.map((v) => Math.round(v) + 0);
  foto("divide", `Se divide entre ${n} y se redondea al entero más cercano.`, {
    crudo: crudos,
    coeficientes,
  });
  const bien = iguales(coeficientes, exacto);
  foto(
    "fin",
    bien
      ? `Sale ${coeficientes.join(", ")}: lo mismo que por el método del colegio.`
      : `Sale ${coeficientes.join(", ")} y lo correcto era ${exacto.join(", ")}. ${envueltos.map((e) => `El término de x${exponente(e.de)} se sumó al de x${exponente(e.a)}`).join(". ")}. Ningún aviso: solo una respuesta falsa.`,
    { crudo: crudos, coeficientes, bien },
  );
  return pasos;
}

export interface PasoRedondeo extends PasoDeEscena {
  fase: "inicio" | "coeficiente" | "fin";
  n: number;
  visibles: number;
  crudo: readonly number[];
  truncado: readonly number[];
  redondeado: readonly number[];
  exacto: readonly number[];
  fallosTruncar: number;
}

export function trazarRedondeo(
  a: readonly number[],
  b: readonly number[],
): PasoRedondeo[] {
  const largo = a.length + b.length - 1;
  const n = potenciaDeDos(largo);
  const crudo = plan(a, b, n).dividido.slice(0, largo);
  const exacto = multiplicarDirecto(a, b);
  const truncado = crudo.map((v) => Math.trunc(v) + 0);
  const redondeado = crudo.map((v) => Math.round(v) + 0);
  const base = { n, crudo, exacto, truncado, redondeado };
  const fallos = truncado.filter((v, k) => v !== exacto[k]).length;
  const pasos: PasoRedondeo[] = [
    {
      ...base,
      fase: "inicio",
      visibles: 0,
      fallosTruncar: 0,
      texto:
        "Estos son los coeficientes tal como salen de la inversa, con todos sus decimales. Tus números eran enteros.",
    },
  ];
  let vistos = 0;
  crudo.forEach((v, k) => {
    if (truncado[k] !== exacto[k] && !pasos.some((p) => p.pregunta))
      pasos.at(-1)!.pregunta = {
        texto: `Sigue un coeficiente que salió como ${verCrudo(v)}. ¿Qué entero guardas?`,
        opciones: [String(truncado[k]), String(redondeado[k])],
        respuesta: String(redondeado[k]),
        pista:
          "Busca el entero más cercano: quitar decimales puede dejarte uno por debajo.",
      };
    if (truncado[k] !== exacto[k]) vistos += 1;
    pasos.push({
      ...base,
      fase: "coeficiente",
      visibles: k + 1,
      fallosTruncar: vistos,
      texto:
        truncado[k] !== exacto[k]
          ? `x${exponente(k)}: salió ${verCrudo(v)}. Truncar da ${truncado[k]}, y lo correcto es ${exacto[k]}.`
          : `x${exponente(k)}: salió ${verCrudo(v)}. Aquí truncar y redondear coinciden.`,
    });
  });
  pasos.push({
    ...base,
    fase: "fin",
    visibles: largo,
    fallosTruncar: fallos,
    texto:
      fallos > 0
        ? `Truncar falló en ${fallos} de ${largo} coeficientes. Redondear los recuperó todos.`
        : `Con estos datos truncar no falló, pero fue suerte: prueba otros polinomios.`,
  });
  return pasos;
}

function azar(n: number, semilla: number) {
  let s = semilla;
  return Array.from({ length: n }, () => {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    return (s >> 16) % 10;
  });
}

export interface MedidaProducto {
  n: number;
  tamano: number;
  directo: number;
  fft: number;
  mariposas: number;
  coinciden: boolean;
}

export function medirProducto(n: number): MedidaProducto {
  const a = azar(n, 7);
  const b = azar(n, 11);
  const r = new Array<number>(2 * n - 1).fill(0);
  let directo = 0;
  for (let i = 0; i < n; i += 1)
    for (let j = 0; j < n; j += 1) {
      r[i + j]! += a[i]! * b[j]!;
      directo += 2;
    }
  const tamano = potenciaDeDos(2 * n - 1);
  const vigia: Vigia = { operaciones: 0, mariposas: 0 };
  const w = raiz(tamano);
  const fa = fft(rellenar(a, tamano).map(real), w, vigia);
  const fb = fft(rellenar(b, tamano).map(real), w, vigia);
  const c = fa.map((z, k) => multiplicar(z, fb[k]!));
  vigia.operaciones += 6 * tamano;
  const inversa = fft(c, conjugado(w), vigia);
  vigia.operaciones += 2 * tamano;
  return {
    n,
    tamano,
    directo,
    fft: vigia.operaciones,
    mariposas: vigia.mariposas,
    coinciden: r.every((v, k) => v === Math.round(inversa[k]!.re / tamano)),
  };
}

export function cuentaDeUnMillon() {
  const n = 1_000_000;
  const tamano = potenciaDeDos(2 * n - 1);
  return {
    productos: n * n,
    mariposas: 3 * (tamano / 2) * Math.log2(tamano),
  };
}

export interface SerieCosto {
  nombre: string;
  valores: readonly number[];
  tono: "heroe" | "base";
}

export interface PasoCosto extends PasoDeEscena {
  marcas: readonly string[];
  series: readonly SerieCosto[];
  hasta: number;
  medida: MedidaProducto;
}

export function trazarCosto(hasta: number): PasoCosto[] {
  const medidas: MedidaProducto[] = [];
  for (let n = 2; n <= hasta; n *= 2) medidas.push(medirProducto(n));
  const marcas = medidas.map((m) => String(m.n));
  const series: SerieCosto[] = [
    { nombre: "Directo", valores: medidas.map((m) => m.directo), tono: "base" },
    { nombre: "FFT", valores: medidas.map((m) => m.fft), tono: "heroe" },
  ];
  const cruce = medidas.findIndex((m) => m.fft < m.directo);
  const pasos = medidas.map((medida, k): PasoCosto => ({
    marcas,
    series,
    hasta: k + 1,
    medida,
    texto:
      medida.fft < medida.directo
        ? `Con ${medida.n} coeficientes: ${miles(medida.directo)} operaciones en el bucle doble, ${miles(medida.fft)} con la FFT, sobre tamaño ${medida.tamano}.`
        : `Con ${medida.n} coeficientes gana el bucle doble: ${miles(medida.directo)} contra ${miles(medida.fft)}. La FFT paga números complejos, tres transformadas y relleno.`,
  }));
  if (cruce >= 2) {
    const n = medidas[cruce]!.n;
    pasos[cruce - 2]!.pregunta = {
      texto:
        "Hasta aquí gana el bucle doble. ¿En qué tamaño pasará la FFT al frente?",
      opciones: sinRepetir([String(n / 2), String(n), String(n * 16)]),
      respuesta: String(n),
      pista:
        "n² crece mucho más rápido, pero la FFT parte de una constante alta: son cientos, no miles.",
    };
  }
  return pasos;
}
