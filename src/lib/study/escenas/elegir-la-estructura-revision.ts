import { Anillo } from "./buffer-y-deque";
import { barajar } from "./busqueda-tipos";
import { costoOrdenar } from "./busqueda-costo";
import { crear } from "./elegir-la-estructura";
import { paseoArray, paseoLista } from "./elegir-la-estructura-medidas";
import { Heap } from "./heap";
import { SinOrden } from "./interfaz-y-costo";
import { ColaArray } from "./pilas-y-colas";

export interface Version {
  ops: number;
  salida: readonly number[];
}

const distintos = (n: number) => barajar(n, 41).map((k) => k * 3 + 1);

export function dedupLista(datos: readonly number[]): Version {
  const vistos = new SinOrden([]);
  let ops = 0;
  for (const x of datos) ops += vistos.contar(vistos.anadir(x));
  return { ops, salida: vistos.vals };
}

export function dedupConjunto(datos: readonly number[]): Version {
  const vistos = crear("hash", [], datos.length + 1);
  const salida: number[] = [];
  for (const x of datos)
    if (!vistos.buscar(x)) {
      vistos.insertar(x);
      salida.push(x);
    }
  return { ops: vistos.ops, salida };
}

export function vaciarArray(datos: readonly number[]): Version {
  const cola = new ColaArray<number>();
  for (const x of datos) cola.encolar(x);
  const salida: number[] = [];
  let ops = 0;
  while (cola.datos.length) {
    salida.push(cola.desencolar()!);
    ops++;
  }
  return { ops: ops + cola.movimientos, salida };
}

export function vaciarAnillo(datos: readonly number[]): Version {
  const cola = new Anillo<number>(Math.max(1, datos.length));
  for (const x of datos) cola.agregarAtras(x);
  const salida: number[] = [];
  while (!cola.vacia) salida.push(cola.quitarFrente()!);
  return { ops: salida.length, salida };
}

function sumarRango(
  estructura: "hash" | "ordenado",
  fechas: readonly number[],
  consultas: number,
): Version {
  const s = crear(estructura, fechas, fechas.length + 1);
  const ordenadas = [...fechas].sort((a, b) => a - b);
  const salida: number[] = [];
  const paso = Math.max(1, Math.floor(ordenadas.length / consultas));
  for (let q = 0; q < consultas; q++) {
    const desde = ordenadas[(q * paso) % ordenadas.length]!;
    salida.push(s.rango(desde, desde + 30).reduce((a, b) => a + b, 0));
  }
  return { ops: s.ops, salida };
}

export const rangoEnTabla = (fechas: readonly number[], consultas = 20) =>
  sumarRango("hash", fechas, consultas);
export const rangoOrdenado = (fechas: readonly number[], consultas = 20) =>
  sumarRango("ordenado", fechas, consultas);

export function colaOrdenando(
  entrantes: readonly number[],
  pendientes: number,
): Version {
  const cola = entrantes.slice(0, pendientes);
  const salida: number[] = [];
  const porVuelta = costoOrdenar(pendientes + 1);
  for (const p of entrantes.slice(pendientes)) {
    cola.push(p);
    cola.sort((a, b) => a - b);
    salida.push(cola.shift()!);
  }
  return { ops: porVuelta * salida.length, salida };
}

export function colaHeap(
  entrantes: readonly number[],
  pendientes: number,
): Version {
  const h = new Heap({ mudo: true });
  for (const p of entrantes.slice(0, pendientes)) h.push(p);
  const inicio = h.comparaciones + h.intercambios;
  const salida: number[] = [];
  for (const p of entrantes.slice(pendientes)) {
    h.push(p);
    salida.push(h.a[0]!.valor);
    h.pop();
  }
  return { ops: h.comparaciones + h.intercambios - inicio, salida };
}

export interface Punto {
  n: number;
  a: number;
  b: number;
}

export type IdCaso =
  "lista-en-bucle" | "borrar-inicio" | "sin-operacion" | "ordenar-en-vuelta";

export const TAMANOS: Record<IdCaso, readonly number[]> = {
  "lista-en-bucle": [100, 400, 800, 1600, 3200],
  "borrar-inicio": [100, 400, 800, 1600, 3200, 6400],
  "sin-operacion": [1000, 2000, 4000, 8000, 16_000, 32_000],
  "ordenar-en-vuelta": [100, 200, 400, 800, 1600],
};

const PAQUETES = 1000;

const CASOS = new Map<IdCaso, Punto[]>();

export function medirCaso(caso: IdCaso): Punto[] {
  const hecho = CASOS.get(caso);
  if (hecho) return hecho;
  const puntos = TAMANOS[caso].map((n) => {
    const datos = distintos(n);
    const par: [Version, Version] =
      caso === "lista-en-bucle"
        ? [dedupLista(datos), dedupConjunto(datos)]
        : caso === "borrar-inicio"
          ? [vaciarArray(datos), vaciarAnillo(datos)]
          : caso === "sin-operacion"
            ? [rangoEnTabla(datos), rangoOrdenado(datos)]
            : (() => {
                const todos = distintos(n + PAQUETES);
                return [colaOrdenando(todos, n), colaHeap(todos, n)];
              })();
    return { n, a: par[0].ops, b: par[1].ops };
  });
  CASOS.set(caso, puntos);
  return puntos;
}

export function medirMismoO() {
  return TAMANOS["sin-operacion"].map((n) => {
    const lista = paseoLista(n);
    const array = paseoArray(n);
    return {
      n,
      pasosLista: lista.pasos,
      pasosArray: array.pasos,
      msLista: lista.ns / 1e6,
      msArray: array.ns / 1e6,
      fallosLista: lista.fallos,
      fallosArray: array.fallos,
    };
  });
}

export function medirDeMas(n: number) {
  const datos = distintos(n);
  const heap = new Heap({ mudo: true, sentido: "max" });
  for (const x of datos) heap.push(x);
  let mayor = -Infinity;
  for (const x of datos) mayor = Math.max(mayor, x);
  return {
    heap: heap.comparaciones + heap.intercambios + n,
    recorrido: n,
    igual: heap.a[0]!.valor === mayor,
  };
}

export interface Evento {
  id: number;
  fecha: number;
}

export function deduplicarLista(eventos: Evento[]) {
  const vistos = new SinOrden([]);
  const salida: Evento[] = [];
  eventos.sort((a, b) => a.fecha - b.fecha);
  let ops = eventos.length;
  for (const e of eventos) {
    const antes = vistos.vals.length;
    ops += vistos.contar(vistos.anadir(e.id));
    if (vistos.vals.length > antes) salida.push(e);
  }
  return { ops, salida };
}

export function deduplicarConjunto(eventos: Evento[]) {
  const vistos = crear("hash", [], eventos.length + 1);
  const salida: Evento[] = [];
  eventos.sort((a, b) => a.fecha - b.fecha);
  let extra = eventos.length;
  for (const e of eventos) {
    extra++;
    if (!vistos.buscar(e.id)) {
      vistos.insertar(e.id);
      salida.push(e);
    }
  }
  return { ops: vistos.ops + extra, salida };
}

export function deduplicarBien(eventos: readonly Evento[]) {
  const vistos = crear("hash", [], eventos.length + 1);
  const salida: Evento[] = [];
  let extra = 0;
  for (const e of eventos) {
    extra++;
    if (!vistos.buscar(e.id)) {
      vistos.insertar(e.id);
      salida.push(e);
    }
  }
  return { ops: vistos.ops + extra, salida };
}

export const eventosDistintos = (n: number): Evento[] =>
  barajar(n, 43).map((id, fecha) => ({ id, fecha }));

export const comparacionesLista = (n: number) => (n * (n - 1)) / 2;

export interface ResultadoTest {
  pasa: boolean;
  detalle: string;
}

export interface FilaTest {
  test: string;
  prueba: "costo" | "corrección" | "nada";
  lista: ResultadoTest;
  conjunto: ResultadoTest;
  bien: ResultadoTest;
}

type Dedup = (e: Evento[]) => { ops: number; salida: Evento[] };

const N_COSTO = 2000;
const TOPE_POR_EVENTO = 20;
const MATRIZ: FilaTest[] = [];

export function matrizDeTests(): FilaTest[] {
  if (MATRIZ.length) return MATRIZ;
  const versiones = {
    lista: deduplicarLista as Dedup,
    conjunto: deduplicarConjunto as Dedup,
    bien: deduplicarBien as unknown as Dedup,
  };
  const correr = (t: (f: Dedup) => ResultadoTest) => ({
    lista: t(versiones.lista),
    conjunto: t(versiones.conjunto),
    bien: t(versiones.bien),
  });
  const pequeno = correr((f) => {
    const { salida } = f(eventosDistintos(5));
    return { pasa: salida.length === 5, detalle: `${salida.length} de 5` };
  });
  const tope = N_COSTO * TOPE_POR_EVENTO;
  const costo = correr((f) => {
    const { ops } = f(eventosDistintos(N_COSTO));
    return {
      pasa: ops <= tope,
      detalle: `${ops.toLocaleString("es")} pasos`,
    };
  });
  const repetido = correr((f) => {
    const entrada = [
      { id: 7, fecha: 20 },
      { id: 7, fecha: 10 },
    ];
    const { salida } = f(entrada);
    const fecha = salida[0]!.fecha;
    return { pasa: fecha === 20, detalle: `se queda la de fecha ${fecha}` };
  });
  MATRIZ.push(
    { test: "5 eventos distintos", prueba: "nada", ...pequeno },
    {
      test: `${N_COSTO.toLocaleString("es")} eventos, tope ${tope.toLocaleString("es")} pasos`,
      prueba: "costo",
      ...costo,
    },
    { test: "2 eventos con el mismo id", prueba: "corrección", ...repetido },
  );
  return MATRIZ;
}

export const DATOS_PEDIDO = [
  { id: "tamano", texto: "hasta un millón de eventos por minuto" },
  { id: "costo", texto: "debe ser O(n) esperado" },
  { id: "primero", texto: "hay que conservar el primero" },
  { id: "test", texto: "adjunta un test con ese tamaño" },
] as const;

export type DatoPedido = (typeof DATOS_PEDIDO)[number]["id"];

export interface Entrega {
  estructura: "lista" | "conjunto";
  conservaElPrimero: boolean;
  conTest: boolean;
  pasos: number;
  ops: number;
  cumple: boolean;
}

export function entregaDelAgente(datos: ReadonlySet<DatoPedido>): Entrega {
  const conjunto = datos.has("tamano") || datos.has("costo");
  const conservaElPrimero = datos.has("primero");
  const conTest = datos.has("test");
  const eventos = eventosDistintos(2000);
  const { ops } = (conjunto ? deduplicarBien : deduplicarLista)(eventos);
  const millon = 1_000_000;
  const pasos = conjunto ? millon * 2 : comparacionesLista(millon);
  return {
    estructura: conjunto ? "conjunto" : "lista",
    conservaElPrimero,
    conTest,
    pasos,
    ops,
    cumple: conjunto && conservaElPrimero && conTest,
  };
}
