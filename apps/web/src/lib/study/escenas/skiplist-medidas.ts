import { Avl } from "./avl";
import { Skiplist, TOPE } from "./skiplist";
import { azar } from "./sondeo-medidas";

export function listaDe(n: number, semilla: number, p = 0.5) {
  const s = new Skiplist({ semilla, p });
  for (let i = 0; i < n; i++) s.insertar(i);
  return s;
}

function promedioPerfecta(n: number, niveles: number) {
  const torres: [number, number][] = [];
  for (let i = 1; i <= n; i++) {
    let a = 0;
    while (a + 1 < niveles && i % 2 ** (a + 1) === 0) a++;
    torres.push([i, a]);
  }
  const s = Skiplist.conAlturas(torres);
  let suma = 0;
  const paso = Math.max(1, Math.floor(n / 64));
  let vistas = 0;
  for (let i = 1; i <= n; i += paso) {
    suma += s.buscar(i).saltos;
    vistas++;
  }
  return suma / vistas;
}

export function medirNivelesPerfectos(n: number, tope: number) {
  return Array.from({ length: tope }, (_, k) => ({
    niveles: k + 1,
    saltos: Math.round(promedioPerfecta(n, k + 1) * 10) / 10,
  }));
}

export function medirPartir(n: number) {
  let peorBinaria = 0;
  const r = azar(11);
  let saltos = 0;
  const veces = 2000;
  for (let k = 0; k < veces; k++) {
    const x = Math.floor(r() * n);
    let lo = 0;
    let hi = n - 1;
    let lecturas = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      lecturas++;
      if (mid === x) break;
      if (mid < x) lo = mid + 1;
      else hi = mid - 1;
    }
    peorBinaria = Math.max(peorBinaria, lecturas);
    saltos += x + 1;
  }
  return { binaria: peorBinaria, lista: Math.round(saltos / veces) };
}

export function medirPorNivel(n: number, busquedas: number, semilla: number) {
  const s = listaDe(n, semilla);
  const r = azar(semilla + 1);
  const suma = Array.from({ length: s.nivel + 1 }, () => 0);
  let total = 0;
  for (let k = 0; k < busquedas; k++) {
    const b = s.buscar(Math.floor(r() * n));
    b.porNivel.forEach((v, i) => (suma[i]! += v));
    total += b.saltos;
  }
  return {
    porNivel: suma.map((v) => v / busquedas),
    total: total / busquedas,
    niveles: s.nivel + 1,
  };
}

export function medirEntreTorres(n: number, semilla: number, nivel: number) {
  const s = listaDe(n, semilla);
  const arriba = s.torres().filter((t) => t.altura > nivel).length;
  const aqui = s.torres().filter((t) => t.altura === nivel).length;
  return aqui / Math.max(1, arriba);
}

class ArbolSinBalance {
  raiz: { clave: number; izq: Hoja; der: Hoja } | null = null;

  insertar(x: number) {
    const nuevo = { clave: x, izq: null as Hoja, der: null as Hoja };
    if (!this.raiz) return void (this.raiz = nuevo);
    let n = this.raiz;
    for (;;) {
      const lado = x < n.clave ? "izq" : "der";
      const s = n[lado];
      if (!s) return void (n[lado] = nuevo);
      n = s;
    }
  }

  buscar(x: number) {
    let n: Hoja = this.raiz;
    let comparaciones = 0;
    while (n) {
      comparaciones++;
      if (n.clave === x) break;
      n = x < n.clave ? n.izq : n.der;
    }
    return comparaciones;
  }
}
type Hoja = { clave: number; izq: Hoja; der: Hoja } | null;

export function medirOrden(tamanos: readonly number[], semilla: number) {
  return tamanos.map((n) => {
    const arbol = new ArbolSinBalance();
    const lista = listaDe(n, semilla);
    for (let i = 0; i < n; i++) arbol.insertar(i);
    const r = azar(semilla + n);
    const veces = 200;
    let enArbol = 0;
    let enLista = 0;
    for (let k = 0; k < veces; k++) {
      const x = Math.floor(r() * n);
      enArbol += arbol.buscar(x);
      enLista += lista.buscar(x).decisiones.length;
    }
    return {
      n,
      arbol: Math.round(enArbol / veces),
      lista: Math.round((enLista / veces) * 10) / 10,
    };
  });
}

export function medirForma(n: number, semilla: number, p = 0.5) {
  const s = listaDe(n, semilla, p);
  const conteo = Array.from({ length: s.nivel + 1 }, () => 0);
  let enlaces = 0;
  for (const t of s.torres()) {
    enlaces += t.altura + 1;
    for (let k = 0; k <= t.altura; k++) conteo[k]!++;
  }
  return {
    conteo,
    esperado: conteo.map((_, k) => n * p ** k),
    enlaces: enlaces / n,
  };
}

export function medirMoneda(n: number, p: number, semilla: number) {
  const s = listaDe(n, semilla, p);
  const r = azar(semilla + 1);
  const veces = 500;
  let saltos = 0;
  for (let k = 0; k < veces; k++)
    saltos += s.buscar(Math.floor(r() * n)).saltos;
  return {
    enlaces: medirForma(n, semilla, p).enlaces,
    saltos: saltos / veces,
    niveles: s.nivel + 1,
  };
}

export function medirGrandesNumeros(
  tamanos: readonly number[],
  semilla: number,
) {
  return tamanos.map((n) => {
    let peor = 0;
    for (let k = 0; k < 20; k++) {
      const { conteo } = medirForma(n, semilla + k);
      peor = Math.max(peor, Math.abs((conteo[1] ?? 0) / n - 0.5));
    }
    return { n, desvio: Math.round(peor * 1000) / 10 };
  });
}

export interface Corrida {
  semilla: number;
  saltos: number;
}

export function medirCorridas(n: number, veces: number) {
  const corridas: Corrida[] = [];
  for (let semilla = 1; semilla <= veces; semilla++) {
    const s = listaDe(n, semilla);
    const x = Math.floor(azar(semilla * 7 + 3)() * n);
    corridas.push({ semilla, saltos: s.buscar(x).saltos });
  }
  const orden = corridas.map((c) => c.saltos).sort((a, b) => a - b);
  const mayor = orden.at(-1)!;
  const cuenta = Array.from({ length: mayor + 1 }, () => 0);
  for (const v of orden) cuenta[v]!++;
  const por = (q: number) => orden[Math.floor(q * (orden.length - 1))]!;
  return {
    cuenta,
    media: orden.reduce((a, b) => a + b, 0) / veces,
    mediana: por(0.5),
    p99: por(0.99),
    peor: mayor,
    cola: cuenta.map((_, k) => orden.filter((v) => v > k).length / veces),
    peorSemilla: corridas.find((c) => c.saltos === mayor)!.semilla,
  };
}

export function peorSemilla(n: number, veces: number) {
  let peor = { semilla: 1, saltos: -1 };
  const todos: number[] = [];
  for (let semilla = 1; semilla <= veces; semilla++) {
    const saltos = listaDe(n, semilla).buscar(n - 1).saltos;
    todos.push(saltos);
    if (saltos > peor.saltos) peor = { semilla, saltos };
  }
  todos.sort((a, b) => a - b);
  return { ...peor, mediana: todos[Math.floor(veces / 2)]! };
}

export function medirTorreMayor(n: number, semilla: number) {
  const r = azar(semilla);
  let mayor = 0;
  for (let i = 0; i < n; i++) {
    let h = 0;
    while (h < TOPE - 1 && r() < 0.5) h++;
    mayor = Math.max(mayor, h);
  }
  return mayor;
}

export function medirChoques(n: number, pares: number, semilla: number) {
  const r = azar(semilla);
  let choques = 0;
  let escrituras = 0;
  const s = listaDe(n * 2, semilla);
  for (const c of s.claves()) if (c % 2) s.borrar(c);
  const tocados = (x: number) => {
    const copia = s.insertar(x);
    const t = new Set(
      copia.escrituras
        .filter((e) => e.de !== x)
        .map((e) => `${e.nivel}:${e.de}`),
    );
    escrituras += copia.escrituras.length;
    s.borrar(x);
    return t;
  };
  for (let k = 0; k < pares; k++) {
    const a = 2 * Math.floor(r() * n) + 1;
    const b = 2 * Math.floor(r() * n) + 1;
    const ta = tocados(a);
    const tb = tocados(b);
    if ([...ta].some((e) => tb.has(e))) choques++;
  }
  return { choques: choques / pares, escrituras: escrituras / (2 * pares) };
}

export function medirInsercion(n: number, semilla: number) {
  const s = new Skiplist({ semilla });
  const r = azar(semilla + 1);
  const claves = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [claves[i], claves[j]] = [claves[j]!, claves[i]!];
  }
  const avl = new Avl();
  for (const c of claves) {
    s.insertar(c);
    avl.meterSolo(c);
  }
  return {
    lecturas: s.lecturas / n,
    escrituras: s.escrituras / n,
    alturaAvl: avl.altura(),
    rotaciones: avl.rotaciones / n,
  };
}

export function medirNodosTocados(n: number, semilla: number) {
  const s = listaDe(n, semilla);
  const r = azar(semilla + 2);
  const veces = 500;
  let enLista = 0;
  let enB = 0;
  const POR_NODO = 16;
  for (let k = 0; k < veces; k++) {
    const x = Math.floor(r() * n);
    enLista += s.buscar(x).saltos + 1;
    let lo = 0;
    let hi = n;
    while (hi - lo > 1) {
      const trozo = Math.ceil((hi - lo) / POR_NODO);
      lo += Math.floor((x - lo) / trozo) * trozo;
      hi = Math.min(hi, lo + trozo);
      enB++;
    }
  }
  return { lista: enLista / veces, b: enB / veces };
}
