import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export interface Tamanos {
  N: number;
  M: number;
  B: number;
}

export interface DatoPaso {
  nombre: string;
  valor: string;
  activa?: boolean;
  oculto?: boolean;
}

const VOLADOS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

const coma = (v: number) => String(v).replace(".", ",");

export function grande(v: number) {
  if (v < 1e6) return v.toLocaleString("es");
  const e = Math.floor(Math.log10(v));
  const m = Number((v / 10 ** e).toPrecision(3));
  const potencia = `10${[...String(e)].map((d) => VOLADOS[Number(d)]).join("")}`;
  return m === 1 ? potencia : `${coma(m)} × ${potencia}`;
}

const veces = (n: number, una: string, varias: string) =>
  n === 1 ? `1 ${una}` : `${grande(n)} ${varias}`;
const transferencias = (n: number) =>
  veces(n, "transferencia", "transferencias");
const lista = (v: readonly (string | number)[]) => {
  if (v.length < 2) return v.join("");
  return `${v.slice(0, -1).join(", ")} y ${v.at(-1)}`;
};

function leerCantidades(texto: string, cuantas: number) {
  const trozos = texto
    .trim()
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (trozos.length !== cuantas) return undefined;
  const valores: number[] = [];
  for (const t of trozos) {
    const volado = [...t].map((c) => VOLADOS.indexOf(c));
    const m = /^10\^(\d{1,2})$/.exec(t);
    if (/^\d{1,16}$/.test(t)) valores.push(Number(t));
    else if (m) valores.push(10 ** Number(m[1]));
    else if (t.startsWith("10") && volado.slice(2).every((d) => d >= 0))
      valores.push(10 ** Number(volado.slice(2).join("")));
    else return undefined;
  }
  return valores;
}

type LecturaTamanos =
  { ok: true; tamanos: Tamanos } | { ok: false; error: string };

function revisar(t: Tamanos, minimoBloques: number) {
  if (t.N < 1 || t.B < 1) return "N y B tienen que ser mayores que 0.";
  if (t.M % t.B !== 0)
    return "M tiene que ser múltiplo de B: la memoria se reparte en bloques enteros.";
  if (t.M / t.B < minimoBloques)
    return `En memoria hacen falta al menos ${minimoBloques} bloques: M ≥ ${minimoBloques} × B.`;
  return undefined;
}

export function leerCinta(texto: string): LecturaTamanos {
  const v = leerCantidades(texto, 3);
  if (!v) return { ok: false, error: "Escribe tres números: N, M y B." };
  const [N, M, B] = v as [number, number, number];
  const error = revisar({ N, M, B }, 2);
  if (error) return { ok: false, error };
  if (N < 4 || N > 24)
    return { ok: false, error: "En el escenario caben de 4 a 24 registros." };
  if (B > 4) return { ok: false, error: "Usa bloques de 1 a 4 registros." };
  if (M > 16 || M / B > 8)
    return { ok: false, error: "Usa M hasta 16 y hasta 8 bloques de memoria." };
  return { ok: true, tamanos: { N, M, B } };
}

export function leerEscala(texto: string): LecturaTamanos {
  const v = leerCantidades(texto, 3);
  if (!v) return { ok: false, error: "Escribe tres números: N, M y B." };
  const [N, M, B] = v as [number, number, number];
  const error = revisar({ N, M, B }, 3);
  if (error) return { ok: false, error };
  if (N > 1e15) return { ok: false, error: "Usa N hasta 10^15." };
  return { ok: true, tamanos: { N, M, B } };
}

export function leerGrado(texto: string): LecturaTamanos {
  const l = leerEscala(texto);
  if (!l.ok) return l;
  const { N, M, B } = l.tamanos;
  if (N > 5000) return { ok: false, error: "Para medir, usa N hasta 5000." };
  if (M / B > 40)
    return { ok: false, error: "Para medir, usa hasta 40 bloques de memoria." };
  if (N <= M)
    return {
      ok: false,
      error: "Con N ≤ M todo cabe en memoria: no hay nada que mezclar.",
    };
  return l;
}

export function leerDisco(texto: string): LecturaTamanos {
  const v = leerCantidades(texto, 3);
  if (!v) return { ok: false, error: "Escribe tres números: N, M y B." };
  const [N, M, B] = v as [number, number, number];
  const error = revisar({ N, M, B }, 1);
  if (error) return { ok: false, error };
  if (N < 4 || N > 32)
    return { ok: false, error: "En el escenario caben de 4 a 32 registros." };
  if (B > 8) return { ok: false, error: "Usa bloques de 1 a 8 registros." };
  if (M / B > 6) return { ok: false, error: "Usa hasta 6 bloques de memoria." };
  return { ok: true, tamanos: { N, M, B } };
}

export function leerMemoria(texto: string): LecturaTamanos {
  const v = leerCantidades(texto, 2);
  if (!v) return { ok: false, error: "Escribe dos números: M y B." };
  const [M, B] = v as [number, number];
  const error = revisar({ N: 1, M, B }, 3);
  if (error) return { ok: false, error };
  if (M > 1e13) return { ok: false, error: "Usa M hasta 10^13." };
  return { ok: true, tamanos: { N: 1, M, B } };
}

export function leerRegistros(texto: string): number | undefined {
  const v = leerCantidades(texto, 1);
  return v && v[0]! >= 1000 && v[0]! <= 1e15 ? v[0] : undefined;
}

export type LecturaBusqueda =
  { ok: true; busqueda: Busqueda } | { ok: false; error: string };

export function leerBusqueda(texto: string): LecturaBusqueda {
  const v = leerCantidades(texto, 3);
  if (!v)
    return { ok: false, error: "Escribe tres números: N, B y la posición." };
  const [N, B, clave] = v as [number, number, number];
  if (B < 2 || B >= N)
    return { ok: false, error: "B tiene que estar entre 2 y N − 1." };
  if (N > 1e15) return { ok: false, error: "Usa N hasta 10^15." };
  if (clave >= N)
    return {
      ok: false,
      error: "La posición empieza en 0: tiene que ser menor que N.",
    };
  return { ok: true, busqueda: { N, B, clave } };
}

export type LecturaUnion =
  { ok: true; union: TamanosUnion } | { ok: false; error: string };

export function leerUnion(texto: string): LecturaUnion {
  const v = leerCantidades(texto, 4);
  if (!v)
    return {
      ok: false,
      error: "Escribe cuatro números: clientes, pedidos, M y B.",
    };
  const [clientes, pedidos, M, B] = v as [number, number, number, number];
  const error = revisar({ N: 1, M, B }, 3);
  if (error) return { ok: false, error };
  if (clientes < 2 || clientes > 8 || pedidos < 2 || pedidos > 12)
    return {
      ok: false,
      error: "En el escenario caben de 2 a 8 clientes y de 2 a 12 pedidos.",
    };
  if (B > 4) return { ok: false, error: "Usa bloques de 1 a 4 registros." };
  if (M > 16 || M / B > 6)
    return { ok: false, error: "Usa M hasta 16 y hasta 6 bloques de memoria." };
  return { ok: true, union: { clientes, pedidos, M, B } };
}

export const grado = (M: number, B: number) => Math.floor(M / B) - 1;
export const bloquesDe = (N: number, B: number) => Math.ceil(N / B);

export function pasadasDe(corridas: number, k: number) {
  if (corridas <= 1) return 0;
  if (k < 2) return undefined;
  let quedan = corridas;
  let pasadas = 0;
  while (quedan > 1) {
    quedan = Math.ceil(quedan / k);
    pasadas += 1;
  }
  return pasadas;
}

export function cuentaExterna(t: Tamanos, k = grado(t.M, t.B)) {
  const corridas = Math.ceil(t.N / t.M);
  const pasadas = pasadasDe(corridas, k);
  return {
    corridas,
    k,
    pasadas,
    transferencias:
      pasadas === undefined
        ? undefined
        : 2 * bloquesDe(t.N, t.B) * (1 + pasadas),
  };
}

const TEXTO = [9, 2, 7, 4, 8, 1, 6, 3, 5, 0, 11, 10];

export function archivoDe(N: number) {
  if (N === 12) return [...TEXTO];
  const a = Array.from({ length: N }, (_, i) => i);
  let s = N * 31 + 7;
  for (let i = N - 1; i > 0; i -= 1) {
    s = (s * 75 + 74) % 65537;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export type Zona = "a" | "mem" | "b";

export interface Lugar {
  zona: Zona;
  slot: number;
}

export interface Tramo {
  zona: "a" | "b";
  desde: number;
  hasta: number;
  activo?: boolean;
  nombre?: string;
}

export interface Forma {
  etiquetas: readonly string[];
  capacidadA: number;
  capacidadB: number;
  B: number;
  marcos: number;
  conNombres: boolean;
}

export type FaseCinta =
  | "inicio"
  | "lee"
  | "ordena"
  | "escribe"
  | "listas"
  | "carga"
  | "saca"
  | "vuelca"
  | "rellena"
  | "grupo"
  | "fin"
  | "atasco"
  | "entra"
  | "reparte"
  | "repartido"
  | "tabla"
  | "sondea"
  | "desborde";

export interface PasoCinta extends PasoDeEscena {
  fase: FaseCinta;
  forma: Forma;
  lugares: readonly Lugar[];
  tramos: readonly Tramo[];
  marcos: readonly string[];
  focos: readonly string[];
  idsCabeza: readonly number[];
  cabezas: readonly string[];
  idSale?: number;
  sale?: string;
  lecturas: number;
  escrituras: number;
  pasada: number;
  corridas: number;
  hito: boolean;
  grupo: number;
  cumple?: boolean;
  ultimo?: string;
  pares?: readonly string[];
  fuera?: string;
}

export interface OpcionesOrden {
  k?: number;
  sinOrdenar?: boolean;
  fotos?: boolean;
}

export interface Ejecucion {
  pasos: PasoCinta[];
  forma: Forma;
  resultado: number[];
  generaciones: number[][][];
  lecturas: number;
  escrituras: number;
  comparaciones: number;
  pasadas: number;
  corridasIniciales: number;
  k: number;
  atascada: boolean;
}

class Cabezas {
  items: { valor: number; id: number; r: number }[] = [];
  comparaciones = 0;

  private menor(i: number, j: number) {
    this.comparaciones += 1;
    return this.items[i]!.valor < this.items[j]!.valor;
  }
  private cambiar(i: number, j: number) {
    [this.items[i], this.items[j]] = [this.items[j]!, this.items[i]!];
  }
  meter(item: { valor: number; id: number; r: number }) {
    this.items.push(item);
    let i = this.items.length - 1;
    while (i > 0) {
      const padre = (i - 1) >> 1;
      if (!this.menor(i, padre)) break;
      this.cambiar(i, padre);
      i = padre;
    }
  }
  sacar() {
    const tope = this.items[0]!;
    const ultimo = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = ultimo;
      let i = 0;
      while (true) {
        const izq = 2 * i + 1;
        const der = izq + 1;
        let m = i;
        if (izq < this.items.length && this.menor(izq, m)) m = izq;
        if (der < this.items.length && this.menor(der, m)) m = der;
        if (m === i) break;
        this.cambiar(i, m);
        i = m;
      }
    }
    return tope;
  }
}

export function ordenarExterno(
  archivo: readonly number[],
  t: Tamanos,
  op: OpcionesOrden = {},
): Ejecucion {
  const { M, B } = t;
  const N = archivo.length;
  const marcos = Math.floor(M / B);
  const k = op.k ?? marcos - 1;
  const fotos = op.fotos ?? true;
  const totalBloques = bloquesDe(N, B);
  const forma: Forma = {
    etiquetas: archivo.map(String),
    capacidadA: totalBloques * B,
    capacidadB: totalBloques * B,
    B,
    marcos,
    conNombres: false,
  };
  const lugares: Lugar[] = archivo.map((_, i) => ({ zona: "a", slot: i }));
  const pasos: PasoCinta[] = [];
  const montones = new Cabezas();

  let lecturas = 0;
  let escrituras = 0;
  let pasada = 0;
  let cuantas = 0;
  let grupoActual = 0;
  let tramos: Tramo[] = [];
  let rotulos: string[] = Array.from({ length: marcos }, () => "");

  const foto = (
    fase: FaseCinta,
    texto: string,
    hito: boolean,
    extra: Partial<PasoCinta> = {},
  ) => {
    if (!fotos) return;
    pasos.push({
      fase,
      texto,
      hito,
      forma,
      lugares: lugares.map((l) => ({ ...l })),
      tramos: tramos.map((x) => ({ ...x })),
      marcos: rotulos,
      focos: [],
      idsCabeza: [],
      cabezas: [],
      lecturas,
      escrituras,
      pasada,
      corridas: cuantas,
      grupo: grupoActual,
      ...extra,
    });
  };
  const bloquesEn = (zona: "a" | "b", desde: number, hasta: number) => {
    const out: string[] = [];
    for (let b = Math.floor(desde / B); b * B < hasta; b += 1)
      out.push(`${zona}:${b}`);
    return out;
  };
  const marcosEn = (cuantos: number, desde = 0) =>
    Array.from({ length: cuantos }, (_, i) => `m:${desde + i}`);

  foto(
    "inicio",
    `El archivo ocupa ${totalBloques} ${totalBloques === 1 ? "bloque" : "bloques"} en el disco A: ${N} registros, de ${B} en ${B}. En memoria caben ${M}.`,
    true,
  );

  let corridas: { ids: number[]; desde: number }[] = [];
  for (let pos = 0; pos < N; pos += M) {
    const ids = Array.from({ length: Math.min(M, N - pos) }, (_, i) => pos + i);
    const bloquesLeidos = bloquesDe(ids.length, B);
    lecturas += bloquesLeidos;
    ids.forEach((id, i) => (lugares[id] = { zona: "mem", slot: i }));
    foto(
      "lee",
      `Lee ${ids.length} ${ids.length === 1 ? "registro" : "registros"} del disco: ${transferencias(bloquesLeidos)}. Llenan la memoria.`,
      false,
      {
        focos: [
          ...bloquesEn("a", pos, pos + ids.length),
          ...marcosEn(bloquesLeidos),
        ],
      },
    );
    const orden = op.sinOrdenar
      ? ids
      : [...ids].sort((x, y) => archivo[x]! - archivo[y]!);
    if (!op.sinOrdenar) {
      orden.forEach((id, i) => (lugares[id] = { zona: "mem", slot: i }));
      foto(
        "ordena",
        `Se ordenan en memoria: ${lista(orden.map((id) => archivo[id]!))}. Comparar aquí no mueve ningún bloque: el contador no cambia.`,
        false,
      );
    }
    orden.forEach((id, i) => (lugares[id] = { zona: "b", slot: pos + i }));
    escrituras += bloquesLeidos;
    tramos.push({ zona: "b", desde: pos, hasta: pos + ids.length });
    corridas.push({ ids: orden, desde: pos });
    cuantas = corridas.length;
    foto(
      "escribe",
      `Se escribe la corrida ${cuantas} en el disco B: ${lista(orden.map((id) => archivo[id]!))}. Son ${transferencias(bloquesLeidos)} más.`,
      true,
      { focos: bloquesEn("b", pos, pos + ids.length) },
    );
  }

  const generaciones = [corridas.map((c) => c.ids.map((i) => archivo[i]!))];
  const corridasIniciales = corridas.length;
  if (corridas.length > 1)
    foto(
      "listas",
      k < 2
        ? `Quedan ${corridas.length} corridas ordenadas. Con ${marcos} bloques de memoria, k = ${marcos} − 1 = ${k}.`
        : `Quedan ${corridas.length} corridas ordenadas. Con ${marcos} bloques de memoria, ${k === marcos - 1 ? `k = ${marcos} − 1 = ${k}` : `se mezclan de ${k} en ${k}, aunque cabrían ${marcos - 1}`}.`,
      true,
    );

  let atascada = false;
  let origen: "a" | "b" = "b";
  while (corridas.length > 1) {
    if (k < 2) {
      atascada = true;
      foto(
        "atasco",
        `Con k = ${k} cada grupo tiene una sola corrida: «mezclarlo» lo copia igual, y seguirían quedando ${corridas.length} corridas para siempre. Hacen falta al menos tres bloques de memoria.`,
        true,
      );
      break;
    }
    const destino: "a" | "b" = origen === "a" ? "b" : "a";
    pasada += 1;
    const nuevas: { ids: number[]; desde: number }[] = [];
    let salidaPos = 0;
    grupoActual = 0;
    const previos = corridas;
    const escritos: Tramo[] = [];

    for (let g = 0; g < previos.length; g += k) {
      const grupo = previos.slice(g, g + k);
      grupoActual += 1;
      rotulos = Array.from({ length: marcos }, (_, i) => {
        if (i === marcos - 1) return "sal";
        return i < grupo.length ? `e${i}` : "—";
      });
      const pintarTramos = () => {
        tramos = [
          ...previos.map((c, i) => ({
            zona: origen,
            desde: c.desde,
            hasta: c.desde + c.ids.length,
            activo: i >= g && i < g + k,
          })),
          ...escritos,
        ];
      };
      pintarTramos();

      const cursor = grupo.map(() => 0);
      const bloque = grupo.map(() => 0);
      const enMarco: number[] = grupo.map(() => 0);
      const cargar = (r: number) => {
        const c = grupo[r]!;
        const ids = c.ids.slice(bloque[r]! * B, (bloque[r]! + 1) * B);
        bloque[r]! += 1;
        lecturas += 1;
        enMarco[r] = ids.length;
        ids.forEach((id, i) => {
          lugares[id] = { zona: "mem", slot: r * B + i };
        });
        return { id: ids[0]!, r, valor: archivo[ids[0]!]! };
      };
      for (let r = 0; r < grupo.length; r += 1) montones.meter(cargar(r));

      let ultimo: number | undefined;
      let enOrden = true;
      const lectura = (extra: Partial<PasoCinta>): Partial<PasoCinta> => {
        const idsCabeza = montones.items
          .map((h) => h.id)
          .sort((x, y) => lugares[x]!.slot - lugares[y]!.slot);
        const cabezas = idsCabeza.map((id) => String(archivo[id]!));
        return {
          idsCabeza,
          cabezas,
          cumple:
            enOrden &&
            (ultimo === undefined ||
              idsCabeza.every((id) => archivo[id]! >= ultimo!)),
          ...(ultimo === undefined ? {} : { ultimo: String(ultimo) }),
          ...extra,
        };
      };
      foto(
        "carga",
        grupo.length === 1
          ? "Esta corrida no tiene con quién mezclarse: se copia al otro disco, bloque a bloque."
          : `Trae el primer bloque de cada corrida del grupo: ${transferencias(grupo.length)}. Cada corrida ofrece su primer registro pendiente, su cabeza.`,
        false,
        lectura({
          focos: [
            ...grupo.map((c) => `${origen}:${Math.floor(c.desde / B)}`),
            ...marcosEn(grupo.length),
          ],
        }),
      );

      const inicioSalida = salidaPos;
      let enSalida: number[] = [];
      const salidaMarco = (marcos - 1) * B;
      const volcar = () => {
        const n = enSalida.length;
        enSalida.forEach((id, i) => {
          lugares[id] = { zona: destino, slot: salidaPos + i };
        });
        const b = Math.floor(salidaPos / B);
        salidaPos += n;
        escrituras += 1;
        enSalida = [];
        escritos.pop();
        escritos.push({ zona: destino, desde: inicioSalida, hasta: salidaPos });
        pintarTramos();
        foto(
          "vuelca",
          `El bloque de salida se escribe en el disco ${destino.toUpperCase()}: una transferencia.`,
          false,
          lectura({ focos: [`${destino}:${b}`, `m:${marcos - 1}`] }),
        );
      };

      const mezclados: number[] = [];
      escritos.push({
        zona: destino,
        desde: inicioSalida,
        hasta: inicioSalida,
      });
      while (montones.items.length > 0) {
        const h = montones.sacar();
        if (ultimo !== undefined && h.valor < ultimo) enOrden = false;
        const antes = montones.items.map((x) => x.valor);
        ultimo = h.valor;
        mezclados.push(h.id);
        lugares[h.id] = {
          zona: "mem",
          slot: salidaMarco + enSalida.length,
        };
        enSalida.push(h.id);
        cursor[h.r]! += 1;
        enMarco[h.r]! -= 1;

        const c = grupo[h.r]!;
        const quedaEnMarco = enMarco[h.r]! > 0;
        if (quedaEnMarco) {
          const id = c.ids[cursor[h.r]!]!;
          montones.meter({ id, r: h.r, valor: archivo[id]! });
        }
        foto(
          "saca",
          antes.length === 0 && !quedaEnMarco
            ? `Sale ${h.valor}, la única cabeza que hay.`
            : `Sale ${h.valor}, la menor de las cabezas. Pasa al bloque de salida.`,
          false,
          lectura({ idSale: h.id, sale: String(h.valor) }),
        );
        if (enSalida.length === B) volcar();
        if (!quedaEnMarco && cursor[h.r]! < c.ids.length) {
          const bloqueLeido = Math.floor((c.desde + cursor[h.r]!) / B);
          montones.meter(cargar(h.r));
          foto(
            "rellena",
            `Se vació el bloque de la entrada e${h.r}: se lee el siguiente de esa corrida, una transferencia.`,
            false,
            lectura({ focos: [`${origen}:${bloqueLeido}`, `m:${h.r}`] }),
          );
        }
      }
      if (enSalida.length > 0) volcar();

      const cierre = g + k >= previos.length;
      nuevas.push({ ids: mezclados, desde: inicioSalida });
      cuantas =
        previos.length - Math.min(previos.length, g + k) + nuevas.length;
      rotulos = rotulos.map(() => "");
      if (cierre) tramos = [...escritos];
      else pintarTramos();
      foto(
        "grupo",
        `${grupo.length === 1 ? "Corrida copiada" : `Mezcla ${grupoActual} lista`}: ${lista(mezclados.map((id) => archivo[id]!))}.${cierre ? ` Termina la pasada ${pasada}: quedan ${nuevas.length} ${nuevas.length === 1 ? "corrida" : "corridas"}.` : ""}`,
        true,
      );
    }
    corridas = nuevas;
    origen = destino;
    generaciones.push(corridas.map((c) => c.ids.map((i) => archivo[i]!)));
  }

  const resultado = (corridas[0]?.ids ?? []).map((id) => archivo[id]!);
  if (!atascada) {
    const total = lecturas + escrituras;
    foto(
      "fin",
      `Terminado: ${total} transferencias = 2 × ${totalBloques} × (1 + ${pasada}). ${pasada === 0 ? "Todo cupo en memoria: una lectura y una escritura" : `El archivo se leyó y se escribió ${1 + pasada} veces`}.`,
      true,
    );
  }
  return {
    pasos,
    forma,
    resultado,
    generaciones,
    lecturas,
    escrituras,
    comparaciones: montones.comparaciones,
    pasadas: pasada,
    corridasIniciales,
    k,
    atascada,
  };
}

const conPregunta = <P extends PasoDeEscena>(p: P, q: Pregunta): P => ({
  ...p,
  pregunta: q,
});

export function pasosCorridas(e: Ejecucion): PasoCinta[] {
  const fin = e.pasos.findIndex((p) => p.fase === "listas");
  const pasos = fin < 0 ? e.pasos : e.pasos.slice(0, fin + 1);
  const N = e.forma.etiquetas.length;
  const M = e.forma.marcos * e.forma.B;
  return pasos.map((p, i) => {
    if (i === 0 && e.corridasIniciales > 1)
      return conPregunta(p, {
        texto: `¿Cuántas corridas saldrán de ${N} registros, si en memoria caben ${M}?`,
        opciones: [...new Set([e.corridasIniciales, N, Math.floor(N / 2)])].map(
          String,
        ),
        respuesta: String(e.corridasIniciales),
        pista: "Cada corrida es lo que cabe en memoria de una vez.",
      });
    if (p.fase === "lee" && pasos[i + 1]?.fase === "ordena" && i === 1)
      return conPregunta(p, {
        texto: "Ahora se ordenan en memoria. ¿Cuántas transferencias suma eso?",
        opciones: ["0", String(p.lecturas), String(M)],
        respuesta: "0",
        pista:
          "Una transferencia es un bloque que cruza entre disco y memoria.",
      });
    return p;
  });
}

export function pasosMezcla(e: Ejecucion): PasoCinta[] {
  const desde = e.pasos.findIndex((p) => p.fase === "listas");
  if (desde < 0) return e.pasos.slice(-1);
  const hasta = e.pasos.findIndex((p, i) => i > desde && p.fase === "grupo");
  if (hasta < 0) return e.pasos.slice(desde);
  const pasos = e.pasos.slice(desde, hasta + 1);
  const dudas = pasos
    .map((p, i) => ({ p, i }))
    .filter(
      ({ p, i }) =>
        pasos[i + 1]?.fase === "saca" && p.cabezas.length > 1 && !p.pregunta,
    );
  const elegidas = [dudas[0], dudas[Math.floor(dudas.length / 2)]];
  return pasos.map((p, i) => {
    if (!elegidas.some((d) => d?.i === i)) return p;
    return conPregunta(p, {
      texto: `Las cabezas son ${lista(p.cabezas)}. ¿Cuál sale ahora?`,
      opciones: p.cabezas,
      respuesta: pasos[i + 1]!.sale!,
      pista: "Siempre sale la menor de las cabezas.",
    });
  });
}

export function pasosCompleto(e: Ejecucion): PasoCinta[] {
  const pasos = e.pasos.filter((p) => p.hito);
  if (e.atascada || e.pasadas === 0) return pasos;
  const opciones = [...new Set([e.pasadas, e.pasadas + 1, e.pasadas + 2])];
  return pasos.map((p, i) =>
    i === 0
      ? conPregunta(p, {
          texto: `${e.corridasIniciales} corridas, y cada pasada las divide entre ${e.k}. ¿Cuántas pasadas de mezcla harán falta?`,
          opciones: opciones.map(String),
          respuesta: String(e.pasadas),
          pista: `Divide ${e.corridasIniciales} entre ${e.k}, redondea hacia arriba y repite hasta llegar a 1.`,
        })
      : p,
  );
}

export function pasosInvariante(e: Ejecucion): PasoCinta[] {
  const desde = e.pasos.findIndex((p) => p.fase === "listas");
  if (desde < 0) return e.pasos.slice(-1);
  const hasta = e.pasos.findIndex((p, i) => i > desde && p.fase === "grupo");
  const tramo = e.pasos.slice(desde, hasta < 0 ? undefined : hasta + 1);
  const pasos = tramo.filter((p) => p.fase === "saca" || p.fase === "carga");
  return pasos.map((p) => {
    if (p.fase !== "saca") return p;
    const resto = p.cabezas.filter((c) => c !== p.sale);
    const contra = resto.length
      ? `las cabezas pendientes son ${lista(resto)}`
      : "no quedan cabezas";
    return {
      ...p,
      texto: p.cumple
        ? `Sale ${p.sale}, y ${contra}: lo escrito sigue ordenado y no supera a ninguna.`
        : `Sale ${p.sale}, y ${contra}: la frase ya no se cumple. Una corrida sin ordenar puede esconder un valor menor detrás de su cabeza.`,
    };
  });
}

export interface TamanosUnion {
  clientes: number;
  pedidos: number;
  M: number;
  B: number;
}

export interface EjecucionUnion {
  pasos: PasoCinta[];
  forma: Forma;
  pares: string[];
  lecturas: number;
  escrituras: number;
  lecturasFinales: number;
  desborde: boolean;
}

const IDS = [2, 5, 8, 3, 7, 4, 9, 6];

const clienteDel = (i: number, clientes: readonly number[]) =>
  clientes[(i * 5 + 1) % clientes.length]!;

export function unirPorHash(
  t: TamanosUnion,
  op: { malHash?: boolean } = {},
): EjecucionUnion {
  const { M, B } = t;
  const marcos = Math.floor(M / B);
  const k = marcos - 1;
  const clientes = IDS.slice(0, t.clientes);
  const ordenes = Array.from({ length: t.pedidos }, (_, i) =>
    clienteDel(i, clientes),
  );
  const claves = [...clientes, ...ordenes];
  const etiquetas = [
    ...clientes.map((c) => `c${c}`),
    ...ordenes.map((c) => `p${c}`),
  ];
  const hash = (id: number) => (op.malHash ? 0 : id % k);
  const inicioPedidos = bloquesDe(t.clientes, B) * B;

  const regiones = Array.from({ length: k }, (_, p) => {
    const c = clientes.filter((id) => hash(id) === p).length;
    const o = ordenes.filter((id) => hash(id) === p).length;
    return { p, c, o, desdeC: 0, desdeO: 0 };
  });
  let cabeza = 0;
  for (const r of regiones) {
    r.desdeC = cabeza;
    cabeza += bloquesDe(r.c, B) * B;
    r.desdeO = cabeza;
    cabeza += bloquesDe(r.o, B) * B;
  }
  const forma: Forma = {
    etiquetas,
    capacidadA: inicioPedidos + bloquesDe(t.pedidos, B) * B,
    capacidadB: Math.max(B, cabeza),
    B,
    marcos,
    conNombres: true,
  };
  const lugares: Lugar[] = etiquetas.map((_, i) => ({
    zona: "a",
    slot: i < t.clientes ? i : inicioPedidos + i - t.clientes,
  }));
  const tramosA: Tramo[] = [
    { zona: "a", desde: 0, hasta: t.clientes, nombre: "clientes" },
    {
      zona: "a",
      desde: inicioPedidos,
      hasta: inicioPedidos + t.pedidos,
      nombre: "pedidos",
    },
  ];
  const tramosB: Tramo[] = regiones
    .filter((r) => r.c + r.o > 0)
    .map((r) => ({
      zona: "b",
      desde: r.desdeC,
      hasta: r.desdeO + r.o,
      nombre: `P${r.p}`,
    }));

  const pasos: PasoCinta[] = [];
  let lecturas = 0;
  let escrituras = 0;
  let lecturasFinales = 0;
  let rotulos: string[] = [
    "ent",
    ...Array.from({ length: k }, (_, p) => `P${p}`),
  ];
  const pares: string[] = [];
  const tramos = () => [...tramosA, ...tramosB];
  const foto = (
    fase: FaseCinta,
    texto: string,
    extra: Partial<PasoCinta> = {},
  ) =>
    pasos.push({
      fase,
      texto,
      hito: false,
      forma,
      lugares: lugares.map((l) => ({ ...l })),
      tramos: tramos(),
      marcos: rotulos,
      focos: [],
      idsCabeza: [],
      cabezas: [],
      lecturas,
      escrituras,
      pasada: 0,
      corridas: 0,
      grupo: 0,
      pares: [...pares],
      ...extra,
    });

  foto(
    "inicio",
    `Dos archivos en el disco A: ${t.clientes} clientes y ${t.pedidos} pedidos. Con ${marcos} bloques de memoria hay uno de entrada y ${k} para repartir, así que se hacen ${k} particiones.`,
  );

  const usados = regiones.map(() => ({ c: 0, o: 0 }));
  const buffers: number[][] = regiones.map(() => []);
  const volcar = (p: number, tipo: "c" | "o") => {
    const r = regiones[p]!;
    const u = usados[p]!;
    const desde = tipo === "c" ? r.desdeC + u.c : r.desdeO + u.o;
    const lleno = buffers[p]!.length === B;
    buffers[p]!.forEach((id, i) => {
      lugares[id] = { zona: "b", slot: desde + i };
    });
    if (tipo === "c") u.c += buffers[p]!.length;
    else u.o += buffers[p]!.length;
    buffers[p] = [];
    escrituras += 1;
    foto(
      "vuelca",
      lleno
        ? `El bloque de P${p} se llenó: se escribe en su partición, una transferencia.`
        : `Se acabó el archivo: lo que queda en P${p} se escribe aunque el bloque no esté lleno. Una transferencia.`,
      { focos: [`b:${Math.floor(desde / B)}`, `m:${p + 1}`] },
    );
  };
  const repartir = (desde: number, cuantos: number, tipo: "c" | "o") => {
    for (let b = 0; b * B < cuantos; b += 1) {
      const ids = Array.from(
        { length: Math.min(B, cuantos - b * B) },
        (_, i) => desde + b * B + i,
      );
      lecturas += 1;
      ids.forEach((id, i) => (lugares[id] = { zona: "mem", slot: i }));
      foto(
        "entra",
        `Entra un bloque: ${lista(ids.map((id) => etiquetas[id]!))}. Una transferencia.`,
        { focos: [`a:${(tipo === "c" ? 0 : inicioPedidos / B) + b}`, "m:0"] },
      );
      let movidos: string[] = [];
      for (const id of ids) {
        const p = hash(claves[id]!);
        lugares[id] = { zona: "mem", slot: (p + 1) * B + buffers[p]!.length };
        buffers[p]!.push(id);
        movidos.push(`${etiquetas[id]} a P${p}`);
        if (buffers[p]!.length === B) {
          foto(
            "reparte",
            `Reparte por hash(id) = id mod ${k}: ${lista(movidos)}.`,
            {
              focos: [`m:${p + 1}`],
            },
          );
          movidos = [];
          volcar(p, tipo);
        }
      }
      if (movidos.length > 0)
        foto(
          "reparte",
          `Reparte por hash(id) = id mod ${k}: ${lista(movidos)}.`,
        );
    }
    regiones.forEach((_, p) => {
      if (buffers[p]!.length > 0) volcar(p, tipo);
    });
  };
  repartir(0, t.clientes, "c");
  repartir(t.clientes, t.pedidos, "o");
  foto(
    "repartido",
    `Repartido. Costó ${lecturas} lecturas y ${escrituras} escrituras, y ningún registro se comparó con otro. Un pedido y su cliente tienen el mismo id: cayeron en la misma partición.`,
  );

  rotulos = Array.from({ length: marcos }, (_, i) =>
    i === marcos - 1 ? "ped" : "tab",
  );
  const capacidadTabla = (marcos - 1) * B;
  let desborde = false;
  for (const r of regiones) {
    if (r.c + r.o === 0) continue;
    const idsC = etiquetas
      .map((_, id) => id)
      .filter((id) => id < t.clientes && hash(claves[id]!) === r.p);
    const idsO = etiquetas
      .map((_, id) => id)
      .filter((id) => id >= t.clientes && hash(claves[id]!) === r.p);
    if (idsC.length > capacidadTabla) {
      desborde = true;
      foto(
        "desborde",
        `La partición P${r.p} tiene ${idsC.length} clientes y la tabla solo tiene sitio para ${capacidadTabla}. No cabe: el reparto no sirvió. Hace falta un hash que reparta mejor, o partir otra vez.`,
        { focos: [`b:${Math.floor(r.desdeC / B)}`] },
      );
      break;
    }
    const enDisco = idsC.map((id) => lugares[id]!);
    const lecturaTabla = bloquesDe(idsC.length, B);
    lecturas += lecturaTabla;
    lecturasFinales += lecturaTabla;
    idsC.forEach((id, i) => (lugares[id] = { zona: "mem", slot: i }));
    foto(
      "tabla",
      `P${r.p}: sus ${idsC.length} ${idsC.length === 1 ? "cliente va" : "clientes van"} a una tabla hash en memoria. ${transferencias(lecturaTabla)}.`,
      {
        focos: Array.from({ length: lecturaTabla }, (_, i) => `m:${i}`),
      },
    );
    for (let b = 0; b * B < idsO.length; b += 1) {
      const ids = idsO.slice(b * B, (b + 1) * B);
      const atras = ids.map((id) => lugares[id]!);
      lecturas += 1;
      lecturasFinales += 1;
      ids.forEach((id, i) => {
        lugares[id] = { zona: "mem", slot: (marcos - 1) * B + i };
      });
      const hallados = ids.map((id) => {
        const c = claves[id]!;
        pares.push(`c${c}–p${c}`);
        return etiquetas[id]!;
      });
      foto(
        "sondea",
        `Entra un bloque de pedidos de P${r.p}: ${lista(hallados)}. Cada uno busca su cliente en la tabla, sin más lecturas.`,
        { focos: [`m:${marcos - 1}`], pares: [...pares] },
      );
      ids.forEach((id, i) => (lugares[id] = atras[i]!));
    }
    idsC.forEach((id, i) => (lugares[id] = enDisco[i]!));
  }
  if (!desborde)
    foto(
      "fin",
      `Unidos ${pares.length} pedidos con ${lecturas + escrituras} transferencias: ${lecturas - lecturasFinales + escrituras} del reparto y ${lecturasFinales} de la lectura final. Sin ordenar nada.`,
    );
  return {
    pasos,
    forma,
    pares,
    lecturas,
    escrituras,
    lecturasFinales,
    desborde,
  };
}

export function pasosReparto(u: EjecucionUnion) {
  return u.pasos.slice(0, u.pasos.findIndex((p) => p.fase === "repartido") + 1);
}

export function pasosUnion(u: EjecucionUnion) {
  return u.pasos.slice(u.pasos.findIndex((p) => p.fase === "repartido"));
}

export interface Rejilla {
  ancho: number;
  alto: number;
  c: number;
  yA: number;
  yMem: number;
  yB: number;
  altoFila: number;
  celda: (zona: Zona, slot: number) => { x: number; y: number };
  caja: (zona: Zona, b: number) => { x: number; y: number; w: number };
}

const SEPARA = 6;
const ROTULO = 18;

export function geometriaCinta(f: Forma, lienzo: number): Rejilla {
  const c = lienzo < 420 ? 30 : 36;
  const anchoBloque = f.B * c;
  const porFila = Math.max(
    1,
    Math.floor((lienzo + SEPARA) / (anchoBloque + SEPARA)),
  );
  const altoFila = c + (f.conNombres ? 26 : 12);
  const altoMarco = c + ROTULO + 6;
  const filas = (n: number) => Math.ceil(n / porFila);
  const yA = ROTULO + 2;
  const hA = filas(f.capacidadA / f.B) * altoFila;
  const yMem = yA + hA + ROTULO + 6;
  const hMem = filas(f.marcos) * altoMarco;
  const yB = yMem + hMem + ROTULO;
  const hB = filas(f.capacidadB / f.B) * altoFila;

  const origen = (n: number) => {
    const usadas = Math.min(n, porFila);
    return Math.max(0, (lienzo - usadas * (anchoBloque + SEPARA) + SEPARA) / 2);
  };
  const caja = (zona: Zona, b: number) => {
    const total =
      zona === "mem"
        ? f.marcos
        : (zona === "a" ? f.capacidadA : f.capacidadB) / f.B;
    const fila = Math.floor(b / porFila);
    const col = b % porFila;
    const x = origen(total) + col * (anchoBloque + SEPARA);
    const y =
      zona === "mem"
        ? yMem + fila * altoMarco + ROTULO
        : (zona === "a" ? yA : yB) + fila * altoFila;
    return { x, y, w: anchoBloque };
  };
  return {
    ancho: lienzo,
    alto: yB + hB + 4,
    c,
    yA,
    yMem,
    yB,
    altoFila,
    caja,
    celda: (zona, slot) => {
      const k = caja(zona, Math.floor(slot / f.B));
      return { x: k.x + (slot % f.B) * c, y: k.y };
    },
  };
}

class Marcos {
  marcos: (number | null)[];
  private uso: number[] = [];
  constructor(n: number) {
    this.marcos = Array.from({ length: n }, () => null);
  }
  tocar(b: number) {
    const esta = this.marcos.includes(b);
    if (!esta) {
      const libre = this.marcos.indexOf(null);
      const donde = libre >= 0 ? libre : this.marcos.indexOf(this.uso.shift()!);
      this.marcos[donde] = b;
    }
    this.uso = [...this.uso.filter((x) => x !== b), b];
    return esta;
  }
  get residentes() {
    return this.marcos
      .filter((b): b is number => b !== null)
      .sort((x, y) => x - y);
  }
}

export interface PasoPedir extends PasoDeEscena {
  fase: "inicio" | "pide" | "fin";
  tamanos: Tamanos;
  marcos: readonly (number | null)[];
  residentes: readonly number[];
  transferencias: number;
  pedido?: number;
  acierto?: boolean;
  utiles: number;
}

export function pedirRegistros(
  peticiones: readonly number[],
  t: Tamanos,
): PasoPedir[] {
  const memoria = new Marcos(Math.floor(t.M / t.B));
  const pasos: PasoPedir[] = [];
  let cuenta = 0;
  const foto = (
    fase: PasoPedir["fase"],
    texto: string,
    extra: Partial<PasoPedir> = {},
  ) =>
    pasos.push({
      fase,
      texto,
      tamanos: t,
      marcos: [...memoria.marcos],
      residentes: memoria.residentes,
      transferencias: cuenta,
      utiles: peticiones.length,
      ...extra,
    });
  foto(
    "inicio",
    `El disco guarda ${t.N} registros en bloques de ${t.B}. En memoria caben ${t.M}: ${Math.floor(t.M / t.B)} ${t.M / t.B === 1 ? "bloque" : "bloques"}.`,
  );
  peticiones.forEach((r, i) => {
    const b = Math.floor(r / t.B);
    const previo = memoria.residentes;
    const acierto = memoria.tocar(b);
    if (!acierto) cuenta += 1;
    const sale = previo.find((x) => !memoria.residentes.includes(x));
    const siguiente = peticiones[i + 1];
    foto(
      "pide",
      acierto
        ? `Pides el registro ${r}. Su bloque ya está en memoria: no cuesta nada.`
        : `Pides el registro ${r} y llega su bloque entero, el ${b}: una transferencia.${sale === undefined ? "" : ` El bloque ${sale} deja su sitio.`}`,
      {
        pedido: r,
        acierto,
        ...(siguiente !== undefined && i === 0
          ? {
              pregunta: {
                texto: `Ahora pides el registro ${siguiente}. ¿Cuánto cuesta?`,
                opciones: ["0", "1"],
                respuesta: memoria.residentes.includes(
                  Math.floor(siguiente / t.B),
                )
                  ? "0"
                  : "1",
                pista: "Mira si su bloque ya está en memoria.",
              },
            }
          : {}),
      },
    );
  });
  foto(
    "fin",
    `${veces(peticiones.length, "petición", "peticiones")}, ${transferencias(cuenta)}. Comparar o leer lo que ya está en memoria no entra en la cuenta.`,
  );
  return pasos;
}

export interface VistaDisco {
  nombre: string;
  orden: readonly number[];
  transferencias: number;
  residentes: readonly number[];
  actual?: number;
  acierto?: boolean;
}

export interface PasoRecorrer extends PasoDeEscena {
  fase: "inicio" | "salta" | "fin";
  tamanos: Tamanos;
  visita: number;
  vistas: readonly VistaDisco[];
}

function regado(N: number, B: number) {
  const nb = bloquesDe(N, B);
  const bloques = archivoDe(nb);
  const orden: number[] = [];
  for (let r = 0; r < B; r += 1)
    for (const b of bloques) {
      const s = b * B + r;
      if (s < N) orden.push(s);
    }
  return orden;
}

export function recorrerDisco(
  t: Tamanos,
  nombres = { bloque: "bloque", bloques: "bloques" },
): PasoRecorrer[] {
  const seguido = Array.from({ length: t.N }, (_, i) => i);
  const lista = regado(t.N, t.B);
  const marcos = Math.max(1, Math.floor(t.M / t.B));
  const a = new Marcos(marcos);
  const l = new Marcos(marcos);
  let ta = 0;
  let tl = 0;
  const nb = bloquesDe(t.N, t.B);
  const vistas = (i: number, ha?: boolean, hl?: boolean): VistaDisco[] => [
    {
      nombre: "De seguido",
      orden: seguido,
      transferencias: ta,
      residentes: a.residentes,
      ...(i >= 0 ? { actual: seguido[i]! } : {}),
      ...(ha === undefined ? {} : { acierto: ha }),
    },
    {
      nombre: "Lista repartida",
      orden: lista,
      transferencias: tl,
      residentes: l.residentes,
      ...(i >= 0 ? { actual: lista[i]! } : {}),
      ...(hl === undefined ? {} : { acierto: hl }),
    },
  ];
  const pasos: PasoRecorrer[] = [
    {
      fase: "inicio",
      tamanos: t,
      visita: -1,
      vistas: vistas(-1),
      texto: `Los mismos ${t.N} registros guardados de dos formas: de seguido, y como lista enlazada con los nodos repartidos por el disco.`,
      pregunta: {
        texto: `Son ${t.N} registros de ${t.B} en ${t.B}. ¿Cuántas transferencias cuesta recorrerlos de seguido?`,
        opciones: [...new Set([nb, t.N, t.B])].map(String),
        respuesta: String(nb),
        pista: `Cada lectura trae ${t.B} ${t.B === 1 ? "registro útil" : "registros útiles"}.`,
      },
    },
  ];
  for (let i = 0; i < t.N; i += 1) {
    const ha = a.tocar(Math.floor(seguido[i]! / t.B));
    const hl = l.tocar(Math.floor(lista[i]! / t.B));
    if (!ha) ta += 1;
    if (!hl) tl += 1;
    const vaLista = hl
      ? `la lista encuentra su nodo ya en memoria`
      : `la lista salta al ${nombres.bloque} ${Math.floor(lista[i]! / t.B)} y paga una lectura`;
    pasos.push({
      fase: "salta",
      tamanos: t,
      visita: i,
      vistas: vistas(i, ha, hl),
      texto: `Registro ${i + 1}: ${ha ? "de seguido ya estaba en memoria" : "de seguido lee un bloque nuevo"}; ${vaLista}.`,
    });
  }
  const iguales = ta === tl;
  pasos.push({
    fase: "fin",
    tamanos: t,
    visita: t.N - 1,
    vistas: vistas(t.N - 1),
    texto: iguales
      ? `Empate a ${ta}: todos los ${nombres.bloques} caben en memoria, y una vez dentro saltar no cuesta. Baja M para ver la diferencia.`
      : `De seguido ${ta}, la lista ${tl}. Los dos recorridos son O(n), y aquí difieren en un factor de ${Number((tl / ta).toFixed(1))}.`,
  });
  return pasos;
}

export interface Busqueda {
  N: number;
  B: number;
  clave: number;
}

export interface Carril {
  lo: number;
  hi: number;
  transferencias: number;
  listo: boolean;
}

export interface PasoBusqueda extends PasoDeEscena {
  fase: "inicio" | "lee" | "fin";
  busqueda: Busqueda;
  binaria: Carril;
  arbol: Carril;
}

function carrilBinario({ N, B, clave }: Busqueda) {
  const carril: { lo: number; hi: number }[] = [];
  let lo = 0;
  let hi = N - 1;
  let enMano = -1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const b = Math.floor(mid / B);
    if (b !== enMano) {
      enMano = b;
      if (mid === clave) lo = hi = mid;
      else if (mid < clave) lo = mid + 1;
      else hi = mid - 1;
      carril.push({ lo, hi });
      if (lo === hi) break;
      continue;
    }
    if (mid === clave) break;
    if (mid < clave) lo = mid + 1;
    else hi = mid - 1;
    carril[carril.length - 1] = { lo, hi };
  }
  return carril;
}

function carrilArbol({ N, B, clave }: Busqueda) {
  const carril: { lo: number; hi: number }[] = [];
  let lo = 0;
  let hi = N - 1;
  while (lo < hi) {
    const tam = hi - lo + 1;
    const hijo = Math.ceil(tam / B);
    const i = Math.floor((clave - lo) / hijo);
    lo += i * hijo;
    hi = Math.min(hi, lo + hijo - 1);
    carril.push({ lo, hi });
  }
  return carril;
}

export function buscarEnDisco(b: Busqueda): PasoBusqueda[] {
  const bin = carrilBinario(b);
  const arb = carrilArbol(b);
  const carril = (c: { lo: number; hi: number }[], t: number): Carril => {
    const cuantas = Math.min(t, c.length);
    const p = cuantas > 0 ? c[cuantas - 1]! : { lo: 0, hi: b.N - 1 };
    return { ...p, transferencias: cuantas, listo: t >= c.length };
  };
  const total = Math.max(bin.length, arb.length);
  const pasos: PasoBusqueda[] = [
    {
      fase: "inicio",
      busqueda: b,
      binaria: carril(bin, 0),
      arbol: carril(arb, 0),
      texto: `El archivo está ordenado: ${grande(b.N)} registros en bloques de ${grande(b.B)}. Se busca la posición ${grande(b.clave)}.`,
      pregunta: {
        texto: `Un nodo del B-tree es un bloque y tiene ${grande(b.B)} hijos. ¿Cuántas transferencias le tomará a él?`,
        opciones: [...new Set([arb.length, bin.length, arb.length + 2])]
          .sort((x, y) => x - y)
          .map(String),
        respuesta: String(arb.length),
        pista: `Cada lectura divide lo que queda entre ${grande(b.B)}.`,
      },
    },
  ];
  for (let t = 1; t <= total; t += 1) {
    const q = (lo: number, hi: number) => grande(hi - lo + 1);
    const b1 = carril(bin, t);
    const a1 = carril(arb, t);
    pasos.push({
      fase: "lee",
      busqueda: b,
      binaria: b1,
      arbol: a1,
      texto: `Transferencia ${t}: a la binaria le quedan ${q(b1.lo, b1.hi)} y al B-tree ${q(a1.lo, a1.hi)}.`,
    });
  }
  const f = pasos.at(-1)!;
  pasos.push({
    ...f,
    fase: "fin",
    texto: `Binaria ${f.binaria.transferencias}, B-tree ${f.arbol.transferencias}. Las dos son logarítmicas: la base es lo que cambió, 2 contra ${grande(b.B)}.`,
  });
  return pasos;
}

const SEGUNDOS = { comparar: 1e-9, memoria: 1e-7, ssd: 1e-4, magnetico: 1e-2 };

export function tiempo(s: number) {
  const unidades: [number, string][] = [
    [3.156e7, "años"],
    [86400, "días"],
    [3600, "h"],
    [60, "min"],
    [1, "s"],
    [1e-3, "ms"],
    [1e-6, "µs"],
    [1e-9, "ns"],
  ];
  const [base, nombre] = unidades.find(([b]) => s >= b) ?? unidades.at(-1)!;
  const v = s / base;
  const cifra = v >= 10 ? Math.round(v) : Number(v.toFixed(1));
  return `${grande(cifra).replace(".", ",")} ${nombre}`;
}

export interface Barra {
  nombre: string;
  segundos: number;
  tono: "oro" | "base" | "espera";
}

export interface MedidaPaso {
  forma: "linea" | "barras";
  marcas: readonly (string | number)[];
  ejeX: string;
  ejeY: string;
  series: readonly {
    nombre: string;
    valores: readonly (number | null)[];
    tono?: "heroe" | "base" | "referencia";
  }[];
  hasta: number;
}

export interface PasoReloj extends PasoDeEscena {
  activas: readonly number[];
  barras: readonly Barra[];
  datos: readonly DatoPaso[];
  medida?: MedidaPaso;
}

export const comparacionesDe = (n: number) => n * Math.log2(n);

export function relojCuenta(n: number): PasoReloj[] {
  const c = comparacionesDe(n);
  const datos = (activa: boolean): DatoPaso[] => [
    { nombre: "Registros n", valor: grande(n) },
    { nombre: "n × log₂ n comparaciones", valor: grande(c), activa },
  ];
  const promesa: Barra = {
    nombre: "Lo que promete la cuenta",
    segundos: c * SEGUNDOS.comparar,
    tono: "oro",
  };
  return [
    {
      activas: [0],
      barras: [],
      datos: datos(false),
      texto: `Quieres ordenar ${grande(n)} registros con merge sort.`,
    },
    {
      activas: [1],
      barras: [],
      datos: datos(true),
      texto: `Son unas ${grande(c)} comparaciones.`,
      pregunta: {
        texto:
          "Si cada comparación tarda 1 nanosegundo, ¿cuánto debería tardar?",
        opciones: [
          ...new Set([
            tiempo(promesa.segundos),
            tiempo(c * 1e-6),
            tiempo(c * 1e-12),
          ]),
        ],
        respuesta: tiempo(promesa.segundos),
        pista: "Multiplica las comparaciones por 0,000 000 001 s.",
      },
    },
    {
      activas: [2],
      barras: [promesa],
      datos: datos(false),
      texto: `La cuenta promete ${tiempo(promesa.segundos)}. Lo lanzas sobre un archivo más grande que tu memoria.`,
    },
    {
      activas: [3],
      barras: [
        promesa,
        {
          nombre: "Lo que ya llevas esperando",
          segundos: 86400,
          tono: "espera",
        },
      ],
      datos: datos(false),
      texto:
        "Al día siguiente sigue corriendo. Merge sort no cambió: cambió dónde están los datos.",
    },
  ];
}

export function relojAcceso(n: number): PasoReloj[] {
  const c = comparacionesDe(n);
  const accesos: Barra[] = [
    { nombre: "Un acceso a memoria", segundos: SEGUNDOS.memoria, tono: "base" },
    { nombre: "Una lectura en SSD", segundos: SEGUNDOS.ssd, tono: "base" },
    {
      nombre: "Una lectura en disco magnético",
      segundos: SEGUNDOS.magnetico,
      tono: "base",
    },
  ];
  const datos = (r: string): DatoPaso[] => [
    { nombre: "Comparaciones", valor: grande(c) },
    { nombre: "Comparado con la memoria", valor: r, activa: true },
  ];
  const total: Barra = {
    nombre: "Cada comparación, en SSD",
    segundos: c * SEGUNDOS.ssd,
    tono: "oro",
  };
  return [
    {
      activas: [0],
      barras: accesos.slice(0, 1),
      datos: datos("igual"),
      texto:
        "Hasta aquí contaste operaciones como si leer cualquier posición costara lo mismo. En memoria principal, un acceso tarda unos 100 nanosegundos.",
    },
    {
      activas: [0],
      barras: accesos.slice(0, 2),
      datos: datos("× 1000"),
      texto:
        "Una lectura al azar en un SSD tarda unos 100 microsegundos: mil veces más.",
    },
    {
      activas: [0],
      barras: accesos,
      datos: datos("× 100 000"),
      texto:
        "Una lectura al azar en un disco magnético tarda unos 10 milisegundos: cien mil veces más. Cada marca de la regla multiplica: son órdenes de magnitud, y cambian con el hardware.",
    },
    {
      activas: [1],
      barras: accesos,
      datos: datos("× 1000"),
      texto:
        "Ahora imagina que cada comparación de merge sort obliga a una lectura en SSD.",
      pregunta: {
        texto: `${grande(c)} lecturas de 100 µs. ¿Cuánto tarda?`,
        opciones: [
          tiempo(c * SEGUNDOS.memoria),
          tiempo(total.segundos),
          tiempo(c * SEGUNDOS.magnetico),
        ],
        respuesta: tiempo(total.segundos),
        pista: "Una lectura de SSD son 0,0001 s. Un día tiene 86 400 s.",
      },
    },
    {
      activas: [1],
      barras: [...accesos, total],
      datos: datos("× 1000"),
      texto: `${tiempo(total.segundos)} sobre el mismo disco. Cuando los datos no caben en memoria, el costo es mover datos: comparar dos valores ya cargados es casi gratis frente a ir a buscar uno.`,
    },
  ];
}

export function relojExterno(t: Tamanos): PasoReloj[] {
  const c = cuentaExterna(t);
  const lento: Barra = {
    nombre: "Una lectura por comparación",
    segundos: comparacionesDe(t.N) * SEGUNDOS.ssd,
    tono: "base",
  };
  const paso = (
    activas: number[],
    fila: number,
    texto: string,
    barras: Barra[],
    extra: Partial<PasoReloj> = {},
  ): PasoReloj => ({
    activas,
    barras,
    texto,
    datos: [
      { nombre: "Corridas", valor: grande(c.corridas), activa: fila === 1 },
      { nombre: "Grado k", valor: grande(c.k), activa: fila === 2 },
      {
        nombre: "Pasadas",
        valor: fila >= 3 ? String(c.pasadas) : "·",
        activa: fila === 3,
      },
      {
        nombre: "Transferencias",
        valor: fila >= 4 ? grande(c.transferencias!) : "·",
        activa: fila === 4,
      },
    ],
    ...extra,
  });
  const final: Barra = {
    nombre: "Ordenamiento externo",
    segundos: (c.transferencias! * 100) / 1e6,
    tono: "oro",
  };
  return [
    paso(
      [0],
      1,
      `N = ${grande(t.N)} y M = ${grande(t.M)}: salen ${grande(c.corridas)} corridas.`,
      [lento],
    ),
    paso(
      [1],
      2,
      `Con M / B = ${grande(t.M / t.B)} bloques de memoria, k = ${grande(c.k)}.`,
      [lento],
    ),
    paso(
      [2],
      3,
      c.pasadas === 0
        ? "Todo cabe en memoria: no hay nada que mezclar."
        : `Cada pasada divide las corridas entre ${grande(c.k)}: ${veces(c.pasadas!, "pasada basta", "pasadas hacen falta")}.`,
      [lento],
    ),
    paso(
      [3],
      4,
      `2 × ${grande(bloquesDe(t.N, t.B))} × (1 + ${c.pasadas}) = ${grande(c.transferencias!)} transferencias.`,
      [lento],
    ),
    paso(
      [4],
      4,
      `A 100 microsegundos cada una: ${tiempo(final.segundos)}, en lugar de ${tiempo(lento.segundos)}. El mismo disco y los mismos datos. Las lecturas seguidas son aún más rápidas que las lecturas al azar.`,
      [lento, final],
    ),
  ];
}

export function medirGrado(t: Tamanos): PasoReloj[] {
  const archivo = archivoDe(t.N);
  const kMax = grado(t.M, t.B);
  const filas = Array.from({ length: kMax - 1 }, (_, i) => {
    const k = i + 2;
    const e = ordenarExterno(archivo, t, { k, fotos: false });
    return {
      k,
      pasadas: e.pasadas,
      costo: e.lecturas + e.escrituras,
      comparaciones: e.comparaciones,
    };
  });
  const marcas = filas.map((f) => f.k);
  const valores = filas.map((f) => f.costo);
  const medida = (hasta: number): MedidaPaso => ({
    forma: "barras",
    marcas,
    ejeX: "grado k",
    ejeY: "Transferencias medidas",
    series: [{ nombre: "Transferencias", valores, tono: "heroe" }],
    hasta,
  });
  const claves = filas.filter(
    (f, i) => i === 0 || f.pasadas !== filas[i - 1]!.pasadas,
  );
  const ultima = filas.at(-1)!;
  if (claves.at(-1) !== ultima) claves.push(ultima);
  const pasos: PasoReloj[] = claves.map((f, i) => {
    const hasta = f.k - 1;
    const datos: DatoPaso[] = [
      { nombre: "Grado k", valor: String(f.k), activa: true },
      { nombre: "Pasadas", valor: String(f.pasadas), oculto: true },
      { nombre: "Transferencias", valor: grande(f.costo), oculto: true },
      { nombre: "Comparaciones", valor: grande(f.comparaciones), oculto: true },
    ];
    const texto =
      i === 0
        ? `Se ordena de verdad un archivo de ${t.N} registros, mezclando de 2 en 2: ${f.pasadas} pasadas, ${f.costo} transferencias.`
        : f === ultima
          ? `Con toda la memoria, k = ${f.k}: ${f.costo} transferencias, ${(filas[0]!.costo / f.costo).toFixed(1).replace(".", ",")} veces menos que de 2 en 2. Las comparaciones cambiaron, y la cuenta no las mira.`
          : `Con k = ${f.k} cae una pasada: ${f.costo} transferencias. Entre dos caídas, subir k no cambia nada.`;
    return {
      activas: [1, 2],
      barras: [],
      datos,
      medida: medida(hasta),
      texto,
      ...(f === ultima && i > 0
        ? {
            pregunta: {
              texto: `Son ${bloquesDe(t.N, t.B)} bloques. Con toda la memoria, k = ${f.k}, ¿cuántas transferencias?`,
              opciones: [...new Set([f.costo, f.costo * 2, filas[0]!.costo])]
                .sort((x, y) => x - y)
                .map(String),
              respuesta: String(f.costo),
              pista:
                "2 × bloques × (1 + pasadas). Mira si las corridas caben en una mezcla.",
            },
          }
        : {}),
    };
  });
  return pasos;
}

export function medirPasadas(t: Pick<Tamanos, "M" | "B">): PasoReloj[] {
  const k = grado(t.M, t.B);
  const desde = Math.ceil(Math.log10(t.M)) + 1;
  const hasta = Math.min(desde + 8, 15);
  const filas: { N: number; pasadas: number; corridas: number }[] = [];
  for (let e = desde; e <= hasta; e += 1) {
    const N = 10 ** e;
    const corridas = Math.ceil(N / t.M);
    filas.push({ N, corridas, pasadas: pasadasDe(corridas, k)! });
  }
  const marcas = filas.map((f) => grande(f.N));
  const valores = filas.map((f) => f.pasadas);
  const claves = filas.filter(
    (f, i) =>
      i === 0 || i === filas.length - 1 || f.pasadas !== filas[i - 1]!.pasadas,
  );
  return claves.map((f, i) => ({
    activas: [2],
    barras: [],
    datos: [
      { nombre: "Archivo N", valor: grande(f.N), activa: true },
      { nombre: "Corridas", valor: grande(f.corridas) },
      { nombre: "Grado k", valor: grande(k) },
      { nombre: "Pasadas", valor: String(f.pasadas), oculto: true },
    ],
    medida: {
      forma: "barras",
      marcas,
      ejeX: "tamaño del archivo",
      ejeY: "Pasadas",
      series: [{ nombre: "Pasadas", valores, tono: "heroe" }],
      hasta: filas.indexOf(f) + 1,
    },
    texto:
      i === claves.length - 1
        ? `Con ${grande(f.N)} registros bastan ${f.pasadas} pasadas: la base del logaritmo es grande, y el logaritmo casi no se mueve.`
        : `${grande(f.N)} registros: ${f.pasadas} ${f.pasadas === 1 ? "pasada" : "pasadas"}.`,
    ...(i === claves.length - 1 && i > 0
      ? {
          pregunta: {
            texto: `Este archivo es ${grande(f.N / filas[0]!.N)} veces mayor que el de la primera barra. ¿Cuántas pasadas pide?`,
            opciones: [
              ...new Set([f.pasadas, f.pasadas + 3, f.pasadas * 10]),
            ].map(String),
            respuesta: String(f.pasadas),
            pista: `Cada pasada divide entre ${grande(k)}.`,
          },
        }
      : {}),
  }));
}
