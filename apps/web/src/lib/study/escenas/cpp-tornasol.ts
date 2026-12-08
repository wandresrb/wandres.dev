import type { Enlace, Ficha, FotoFichas, Zona } from "./cpp-fichas";
import { Mesa } from "./cpp-mesa";
import type { Fallo, PasoTraza, Pregunta } from "./cpp-traza";

export type OrdenMemoria =
  "normal" | "relaxed" | "acquire" | "release" | "seq_cst";

export interface Op {
  id: string;
  hilo: 0 | 1;
  escribe?: number;
  var: string;
  orden: OrdenMemoria;
  r?: string;
  exige?: number;
}

export interface Prueba {
  id: string;
  titulo: string;
  codigo: readonly string[];
  ops: readonly Op[];
}

const INICIO = "inicio";

export interface Ejecucion {
  lee: Readonly<Record<string, string>>;
  valores: Readonly<Record<string, number>>;
  sincroniza: readonly (readonly [string, string])[];
  permitida: boolean;
  motivo?: string;
  carrera: readonly string[];
}

const inicio = (v: string) => `${INICIO}:${v}`;
const esInicio = (id: string) => id.startsWith(INICIO);
const atomica = (o: Op) => o.orden !== "normal";
const liberal = (o: Op) => o.orden === "release" || o.orden === "seq_cst";
const adquiere = (o: Op) => o.orden === "acquire" || o.orden === "seq_cst";

function ocurreAntes(ops: readonly Op[], lee: Record<string, string>) {
  const k = new Map(ops.map((o, i) => [o.id, i]));
  const n = ops.length;
  const hb = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  ops.forEach((a, i) =>
    ops.forEach((b, j) => {
      if (i < j && a.hilo === b.hilo) hb[i]![j] = true;
    }),
  );
  const sincroniza: [string, string][] = [];
  for (const r of ops) {
    const w = lee[r.id];
    if (!w || esInicio(w)) continue;
    const e = ops[k.get(w)!]!;
    if (liberal(e) && adquiere(r) && e.hilo !== r.hilo) {
      hb[k.get(w)!]![k.get(r.id)!] = true;
      sincroniza.push([w, r.id]);
    }
  }
  for (let c = 0; c < n; c++)
    for (let a = 0; a < n; a++)
      for (let b = 0; b < n; b++) if (hb[a]![c] && hb[c]![b]) hb[a]![b] = true;
  const antes = (a: string, b: string) => hb[k.get(a)!]![k.get(b)!]!;
  return { antes, sincroniza };
}

function permutaciones<T>(l: readonly T[]): T[][] {
  if (l.length < 2) return [[...l]];
  return l.flatMap((x, i) =>
    permutaciones([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r]),
  );
}

function ordenTotal(ops: readonly Op[], lee: Record<string, string>) {
  return permutaciones(ops).some((orden) => {
    const respeta = orden.every((a, i) =>
      orden.slice(i + 1).every((b) => {
        const ka = ops.indexOf(a);
        const kb = ops.indexOf(b);
        return !(a.hilo === b.hilo && kb < ka);
      }),
    );
    if (!respeta) return false;
    const ultimo = new Map<string, string>();
    for (const o of orden) {
      if (o.escribe !== undefined) ultimo.set(o.var, o.id);
      else if ((ultimo.get(o.var) ?? inicio(o.var)) !== lee[o.id]) return false;
    }
    return true;
  });
}

function juzgar(p: Prueba, lee: Record<string, string>): Ejecucion {
  const { ops } = p;
  const { antes, sincroniza } = ocurreAntes(ops, lee);
  const escrituras = (v: string) =>
    ops.filter((o) => o.var === v && o.escribe !== undefined);
  const valor = (id: string) =>
    esInicio(id) ? 0 : ops.find((o) => o.id === id)!.escribe!;
  const valores: Record<string, number> = {};
  for (const o of ops) if (o.r) valores[o.r] = valor(lee[o.id]!);
  let motivo: string | undefined;

  for (const r of ops.filter((o) => o.escribe === undefined)) {
    const w = lee[r.id]!;
    const lista = escrituras(r.var);
    const k = esInicio(w) ? -1 : lista.findIndex((x) => x.id === w);
    if (!esInicio(w) && antes(r.id, w))
      motivo = `\`${r.id}\` no puede leer una escritura que ocurre después`;
    for (const posterior of lista.slice(k + 1))
      if (antes(posterior.id, r.id))
        motivo = `\`${posterior.id}\` ocurre antes que \`${r.id}\`, y debe verse`;
  }
  if (
    !motivo &&
    ops.every((o) => o.orden === "seq_cst") &&
    !ordenTotal(ops, lee)
  )
    motivo = "Ningún orden total único explica estas lecturas";

  const carrera: string[] = [];
  for (const [i, a] of ops.entries())
    for (const b of ops.slice(i + 1)) {
      const conflicto =
        a.var === b.var &&
        (a.escribe !== undefined || b.escribe !== undefined) &&
        a.hilo !== b.hilo &&
        !(atomica(a) && atomica(b));
      if (conflicto && !antes(a.id, b.id) && !antes(b.id, a.id))
        carrera.push(a.var);
    }
  return {
    lee,
    valores,
    sincroniza,
    permitida: !motivo,
    ...(motivo && { motivo }),
    carrera: [...new Set(carrera)],
  };
}

export function ejecuciones(p: Prueba): Ejecucion[] {
  const lecturas = p.ops.filter((o) => o.escribe === undefined);
  const opciones = lecturas.map((r) =>
    [
      inicio(r.var),
      ...p.ops
        .filter((o) => o.var === r.var && o.escribe !== undefined)
        .map((o) => o.id),
    ].filter((id) => {
      if (r.exige === undefined) return true;
      const v = esInicio(id) ? 0 : p.ops.find((o) => o.id === id)!.escribe;
      return v === r.exige;
    }),
  );
  const salida: Ejecucion[] = [];
  const elegir = (k: number, lee: Record<string, string>) => {
    if (k === lecturas.length) return void salida.push(juzgar(p, lee));
    for (const w of opciones[k]!)
      elegir(k + 1, { ...lee, [lecturas[k]!.id]: w });
  };
  elegir(0, {});
  return salida;
}

export const firma = (e: Ejecucion) =>
  Object.entries(e.valores)
    .map(([k, v]) => `${k}=${v}`)
    .join(", ");

export const permitidas = (p: Prueba) =>
  new Set(
    ejecuciones(p)
      .filter((e) => e.permitida)
      .map(firma),
  );

const ORDEN_CPP: Record<OrdenMemoria, string> = {
  normal: "",
  relaxed: "std::memory_order_relaxed",
  acquire: "std::memory_order_acquire",
  release: "std::memory_order_release",
  seq_cst: "std::memory_order_seq_cst",
};

export type Eleccion = "relaxed" | "release-acquire" | "seq_cst";

const ordenes = (e: Eleccion) =>
  e === "relaxed"
    ? ({ w: "relaxed", r: "relaxed" } as const)
    : e === "seq_cst"
      ? ({ w: "seq_cst", r: "seq_cst" } as const)
      : ({ w: "release", r: "acquire" } as const);

export function bufer(e: Eleccion): Prueba {
  const { w, r } = ordenes(e);
  return {
    id: `sb-${e}`,
    titulo: "Búfer de escritura",
    codigo: [
      "// hilo 1",
      `x.store(1, ${ORDEN_CPP[w]});`,
      `r1 = y.load(${ORDEN_CPP[r]});`,
      "// hilo 2",
      `y.store(1, ${ORDEN_CPP[w]});`,
      `r2 = x.load(${ORDEN_CPP[r]});`,
    ],
    ops: [
      { id: "x = 1", hilo: 0, escribe: 1, var: "x", orden: w },
      { id: "r1 = y", hilo: 0, var: "y", orden: r, r: "r1" },
      { id: "y = 1", hilo: 1, escribe: 1, var: "y", orden: w },
      { id: "r2 = x", hilo: 1, var: "x", orden: r, r: "r2" },
    ],
  };
}

export function mensaje(e: Eleccion, datoNormal = false): Prueba {
  const { w, r } = ordenes(e);
  const dato: OrdenMemoria = datoNormal ? "normal" : "relaxed";
  return {
    id: `mp-${e}${datoNormal ? "-normal" : ""}`,
    titulo: "Paso de mensajes",
    codigo: [
      "// hilo 1",
      datoNormal ? "dato = 1;" : "dato.store(1, std::memory_order_relaxed);",
      `bandera.store(1, ${ORDEN_CPP[w]});`,
      "// hilo 2",
      `while (!bandera.load(${ORDEN_CPP[r]})) { }`,
      datoNormal ? "rd = dato;" : "rd = dato.load(std::memory_order_relaxed);",
    ],
    ops: [
      { id: "dato = 1", hilo: 0, escribe: 1, var: "dato", orden: dato },
      { id: "bandera = 1", hilo: 0, escribe: 1, var: "bandera", orden: w },
      { id: "ve bandera", hilo: 1, var: "bandera", orden: r, exige: 1 },
      { id: "rd = dato", hilo: 1, var: "dato", orden: dato, r: "rd" },
    ],
  };
}

export const DOS_ATOMICOS: Prueba = {
  id: "dos-atomicos",
  titulo: "Dos atómicos distintos",
  codigo: [
    "// hilo A",
    "dato = 7;",
    "a.store(1, std::memory_order_release);",
    "b.store(1, std::memory_order_relaxed);",
    "// hilo B",
    "if (b.load(std::memory_order_acquire) == 1)",
    "    usar(dato);",
  ],
  ops: [
    { id: "dato = 7", hilo: 0, escribe: 7, var: "dato", orden: "normal" },
    { id: "a = 1", hilo: 0, escribe: 1, var: "a", orden: "release" },
    { id: "b = 1", hilo: 0, escribe: 1, var: "b", orden: "relaxed" },
    { id: "ve b", hilo: 1, var: "b", orden: "acquire", exige: 1 },
    { id: "usar dato", hilo: 1, var: "dato", orden: "normal", r: "dato" },
  ],
};

export const CERROJO: Prueba = {
  id: "cerrojo",
  titulo: "Un cerrojo por dentro",
  codigo: [
    "// hilo 1",
    "{ std::scoped_lock g(m); dato = 1; }   // soltar: release",
    "// hilo 2, que entra después",
    "{ std::scoped_lock g(m); rd = dato; }  // tomar: acquire",
  ],
  ops: [
    { id: "dato = 1", hilo: 0, escribe: 1, var: "dato", orden: "normal" },
    { id: "suelta m", hilo: 0, escribe: 1, var: "m", orden: "release" },
    { id: "toma m", hilo: 1, var: "m", orden: "acquire", exige: 1 },
    { id: "rd = dato", hilo: 1, var: "dato", orden: "normal", r: "rd" },
  ],
};

export function celdaSpsc(o: {
  tail: "release" | "relaxed";
  head: "release" | "relaxed";
}): Prueba {
  const lee = (x: "release" | "relaxed") =>
    x === "release" ? ("acquire" as const) : ("relaxed" as const);
  return {
    id: `spsc-${o.tail}-${o.head}`,
    titulo: "Una celda de la cola",
    codigo: [
      "// productor",
      "datos_[0] = 7;",
      `tail_.store(1, ${ORDEN_CPP[o.tail]});`,
      `head_.load(${ORDEN_CPP[lee(o.head)]});   // ve 1`,
      "datos_[0] = 9;          // reescribe la celda",
      "// consumidor",
      `tail_.load(${ORDEN_CPP[lee(o.tail)]});   // ve 1`,
      "x = datos_[0];",
      `head_.store(1, ${ORDEN_CPP[o.head]});`,
    ],
    ops: [
      { id: "celda = 7", hilo: 0, escribe: 7, var: "celda", orden: "normal" },
      { id: "tail = 1", hilo: 0, escribe: 1, var: "tail", orden: o.tail },
      { id: "ve head", hilo: 0, var: "head", orden: lee(o.head), exige: 1 },
      { id: "celda = 9", hilo: 0, escribe: 9, var: "celda", orden: "normal" },
      { id: "ve tail", hilo: 1, var: "tail", orden: lee(o.tail), exige: 1 },
      { id: "x = celda", hilo: 1, var: "celda", orden: "normal", r: "x" },
      { id: "head = 1", hilo: 1, escribe: 1, var: "head", orden: o.head },
    ],
  };
}

export type FotoTornasol = FotoFichas;
export type PasoTornasol = PasoTraza<FotoTornasol>;

export const FALLOS_MEMORIA = {
  carrera: {
    id: "carrera",
    titulo: "Carrera de datos: comportamiento indefinido",
    norma: "[intro.races]",
  },
} as const satisfies Record<string, Fallo>;

function foto(
  p: Prueba,
  e: Ejecucion | undefined,
  salida: readonly string[],
): FotoTornasol {
  const sync = new Set(e?.sincroniza.map(([, r]) => r));
  const ficha = (o: Op): Ficha => {
    const lee = e?.lee[o.id];
    const visto = lee
      ? esInicio(lee)
        ? 0
        : p.ops.find((x) => x.id === lee)!.escribe
      : undefined;
    return {
      id: o.id,
      titulo: o.id,
      lineas: [o.orden === "normal" ? "normal" : o.orden],
      ...(sync.has(o.id) && { estado: "gana" as const }),
      ...(e && o.escribe === undefined
        ? {
            etiqueta: `vio ${visto}${sync.has(o.id) ? ", y sincroniza" : ""}`,
          }
        : {}),
    };
  };
  const zona = (h: 0 | 1): Zona => ({
    id: `h${h}`,
    titulo: `hilo ${h + 1}`,
    fichas: p.ops.filter((o) => o.hilo === h).map(ficha),
  });
  const vars = [...new Set(p.ops.map((o) => o.var))];
  const medio: Zona = {
    id: "inicio",
    titulo: "valores iniciales",
    fichas: vars.map((v) => ({ id: inicio(v), titulo: `${v} = 0` })),
  };
  const enlaces: Enlace[] = e
    ? Object.entries(e.lee).map(([r, w]) => ({
        desde: w,
        hacia: r,
        ...(!e.permitida && { roto: true }),
      }))
    : [];
  return {
    zonas: [zona(0), medio, zona(1)],
    enlaces,
    salida,
    ...(e?.permitida && e.carrera.length
      ? { fallo: FALLOS_MEMORIA.carrera }
      : {}),
  };
}

const veredicto = (e: Ejecucion) =>
  e.permitida
    ? e.carrera.length
      ? `Carrera sobre \`${e.carrera.join("`, `")}\`: nada ordena esos accesos.`
      : "permitida"
    : "imposible";

interface OpcionesRecorrido {
  pregunta?: Pregunta & {
    acierto: string;
    respuesta?: (e: Ejecucion) => string;
  };
  decide?: string;
  cierre?: string;
  medido?: readonly string[];
}

export function recorrer(p: Prueba, o: OpcionesRecorrido = {}): PasoTornasol[] {
  const todas = ejecuciones(p);
  const clave = o.decide;
  const orden = clave
    ? [
        ...todas.filter((e) => firma(e) !== clave),
        ...todas.filter((e) => firma(e) === clave),
      ]
    : todas;
  const salida: string[] = [];
  const pasos: PasoTornasol[] = [];
  const empuje = (
    texto: string,
    e?: Ejecucion,
    predice?: PasoTornasol["predice"],
  ) =>
    pasos.push({
      texto,
      lineas: [],
      foto: foto(p, e, [...salida]),
      codigo: p.codigo,
      ...(predice && { predice }),
    });
  empuje(
    `${todas.length === 1 ? "Una ejecución candidata" : `${todas.length} ejecuciones candidatas`}: cada lectura elige qué escritura ve.`,
  );
  for (const e of orden) {
    if (o.pregunta && clave && firma(e) === clave) {
      const { acierto, respuesta, ...q } = o.pregunta;
      empuje(acierto, undefined, {
        ...q,
        respuesta: respuesta?.(e) ?? (e.permitida ? "si" : "no"),
      });
    }
    const texto = e.permitida
      ? e.carrera.length
        ? veredicto(e)
        : `${firma(e)}: el modelo lo permite.`
      : `${firma(e)}: imposible. ${e.motivo}.`;
    salida.push(`${firma(e)}: ${e.carrera.length ? "carrera" : veredicto(e)}`);
    empuje(texto, e);
  }
  if (o.medido) salida.push(...o.medido);
  if (o.cierre) empuje(o.cierre, orden.at(-1));
  return pasos;
}

export const MEDIDO = {
  sbRelaxed: "medido, Apple M4: r1=0, r2=0 entre 1011423 y 1967271 de 2000000",
  sbAcqRel: "medido, Apple M4: r1=0, r2=0 en 1 de 5 corridas, 149 veces",
  sbSeqCst: "medido, Apple M4: r1=0, r2=0 en 0 de 10000000",
  mpRelaxed: "medido, Apple M4: rd=0 entre 196 y 273079 de 2000000",
  mpRelease: "medido, Apple M4: rd=0 en 0 de 10000000",
};

const SI_NO = [
  { id: "si", texto: "Sí" },
  { id: "no", texto: "No" },
];

export const BANDERA_ASM = [
  "adrp x8, _dato@PAGE",
  "ldr w0, [x8, _dato@PAGEOFF]",
  "b __Z4usari",
];

function pasosBandera(): PasoTornasol[] {
  const m = new Mesa([
    ["c", "Lo que escribiste"],
    ["s", "Lo que generó clang -O2"],
  ]);
  const g = m.g;
  const lecturas = BANDERA_ASM.filter((l) => l.includes("_listo")).length;
  m.poner("c", {
    id: "bucle",
    titulo: "while (!listo) { }",
    etiqueta: "espera la bandera",
  });
  m.poner("c", { id: "usar", titulo: "usar(dato);" });
  g.paso(0, () => {}, "El hilo B, compilado solo, con `-O2`.");
  g.pregunta(0, {
    pregunta: "¿Cuántas veces lee `listo` el código que generó clang?",
    opciones: [
      { id: "vueltas", texto: "En cada vuelta" },
      { id: "una", texto: "Una vez" },
      { id: "ninguna", texto: "Ninguna" },
    ],
    respuesta: () => (lecturas === 0 ? "ninguna" : "una"),
    pista: "En B nada cambia `listo`, y el bucle no hace nada visible.",
    acierto: "Compila.",
  });
  g.paso(
    1,
    () => {
      m.poner("s", {
        id: "asm",
        titulo: "hilo_b",
        lineas: BANDERA_ASM,
        etiqueta: "sin bucle",
      });
      m.marcar("bucle", { estado: "apagada", etiqueta: "desapareció" });
    },
    "Salida real. El bucle ya no existe: B no espera, lee `dato` y salta a `usar`.",
  );
  g.paso(
    1,
    () => {},
    "Clang puede suponer que no hay carreras y que un bucle sin efectos termina. Otro compilador podría leer `listo` una sola vez: si era falso, el bucle no acabaría nunca.",
  );
  const codigo = ["// hilo B", "while (!listo) { }", "usar(dato);"];
  for (const p of g.pasos) p.codigo = codigo;
  return g.pasos;
}

export const VOLATILE_REAL = [
  "WARNING: ThreadSanitizer: data race",
  "  Read of size 1 by thread T2:",
  "    #0 main::$_1::operator()() const volatile.cpp:15",
  "  Previous write of size 1 by thread T1:",
  "    #0 main::$_0::operator()() const volatile.cpp:12",
];

export const BANDERA_VOLATILE: Prueba = {
  id: "volatile",
  titulo: "La bandera con volatile",
  codigo: [
    "int dato = 0;",
    "volatile bool listo = false;",
    "// hilo 1",
    "dato = 42;",
    "listo = true;",
    "// hilo 2",
    "while (!listo) { }",
    "rd = dato;",
  ],
  ops: [
    { id: "dato = 42", hilo: 0, escribe: 42, var: "dato", orden: "normal" },
    { id: "listo = 1", hilo: 0, escribe: 1, var: "listo", orden: "normal" },
    { id: "ve listo", hilo: 1, var: "listo", orden: "normal", exige: 1 },
    { id: "rd = dato", hilo: 1, var: "dato", orden: "normal", r: "rd" },
  ],
};

export const SPSC_REAL = {
  buena: { total: "20000100000", avisos: 0 },
  relaxed: { total: "20000100000", avisos: 1 },
  informe: [
    "WARNING: ThreadSanitizer: data race",
    "  Read of size 4 by thread T2:",
    "    #0 Spsc<16ul>::sacar() spsc.cpp:30",
    "  Previous write of size 4 by thread T1:",
    "    #0 Spsc<16ul>::poner(int) spsc.cpp:23",
  ],
};

function pasosTsanSpsc(): PasoTornasol[] {
  const m = new Mesa([
    ["buena", "release y acquire"],
    ["mala", "todo en relaxed"],
  ]);
  const g = m.g;
  const { buena, relaxed, informe } = SPSC_REAL;
  const correr = (zona: string, r: typeof buena) =>
    m.poner(zona, {
      id: zona,
      titulo: `total ${r.total}`,
      lineas: [r.avisos ? "ThreadSanitizer avisa" : "ThreadSanitizer, nada"],
      ...(r.avisos ? { estado: "error" as const } : {}),
    });
  g.paso(
    0,
    () => correr("buena", buena),
    "Dos hilos reales y 200.000 valores: el total es correcto y ThreadSanitizer no informa de nada.",
  );
  g.pregunta(0, {
    pregunta: "Con todo en `relaxed`, ¿sale el total correcto?",
    opciones: [
      { id: "si", texto: "Sí, sigue saliendo" },
      { id: "no", texto: "No: se pierden valores" },
    ],
    respuesta: () => (relaxed.total === buena.total ? "si" : "no"),
    pista: "Un resultado correcto no demuestra que el programa lo sea.",
    acierto: "Corre.",
  });
  g.paso(
    1,
    () => {
      correr("mala", relaxed);
      m.salida = [...informe];
    },
    "El total **siguió siendo correcto**, y ThreadSanitizer informó de una carrera entre `datos_[t % N] = x` y `datos_[h % N]`.",
  );
  g.paso(
    1,
    () => {},
    "Por eso código así se revisa con TSan y se razona con las flechas, nunca solo con pruebas.",
  );
  const codigo = [
    "// clang++ -std=c++23 -g -fsanitize=thread spsc.cpp",
    "// y otra vez, con relaxed en todo",
  ];
  for (const p of g.pasos) p.codigo = codigo;
  return g.pasos;
}

export const CAPITULOS_TORNASOL = {
  bandera: pasosBandera,
  volatile: () =>
    recorrer(BANDERA_VOLATILE, {
      decide: "rd=42",
      pregunta: {
        pregunta: "Con `volatile`, ¿desaparece la carrera?",
        opciones: SI_NO,
        respuesta: (e) => (e.carrera.length ? "no" : "si"),
        pista: "`volatile` no hace atómica una operación ni ordena nada.",
        acierto: "Mírala.",
      },
      medido: VOLATILE_REAL,
      cierre:
        "ThreadSanitizer, sobre el programa real, dice lo mismo que el modelo.",
    }),
  "tsan-spsc": pasosTsanSpsc,
  "sb-relaxed": () =>
    recorrer(bufer("relaxed"), {
      decide: "r1=0, r2=0",
      pregunta: {
        pregunta:
          "Con `relaxed`, ¿el modelo permite `r1=0, r2=0`, que los dos lean el valor viejo?",
        opciones: SI_NO,
        pista:
          "`relaxed` solo pide que la operación sea indivisible. No ordena nada respecto a otra variable.",
        acierto: "Mírala.",
      },
      medido: [MEDIDO.sbRelaxed],
      cierre:
        "No solo está permitido: fue lo más frecuente en esta máquina. Otra máquina dará otros números.",
    }),

  "sb-seq-cst": () =>
    recorrer(bufer("seq_cst"), {
      decide: "r1=0, r2=0",
      pregunta: {
        pregunta: "Con `seq_cst`, ¿sigue permitido `r1=0, r2=0`?",
        opciones: SI_NO,
        pista:
          "Intenta ponerlas en una fila. Si `r1` lee 0, va antes de `y = 1`. Si `r2` lee 0, va antes de `x = 1`. ¿Cabe todo?",
        acierto: "Mírala.",
      },
      medido: [MEDIDO.sbSeqCst],
      cierre:
        "Aquí el 0 sí es una garantía, porque lo dice la norma. Dos millones de ceros no habrían demostrado nada.",
    }),

  "sb-acq-rel": () =>
    recorrer(bufer("release-acquire"), {
      decide: "r1=0, r2=0",
      pregunta: {
        pregunta: "Con `release` y `acquire`, ¿sigue permitido `r1=0, r2=0`?",
        opciones: SI_NO,
        pista:
          "Release y acquire solo crean flechas cuando una lectura ve la escritura. Aquí ninguna la vio.",
        acierto: "Mírala.",
      },
      medido: [MEDIDO.sbAcqRel],
      cierre:
        "Permitido, y aparece rara vez. Hace falta un orden entre dos variables distintas, y solo `seq_cst` lo da.",
    }),

  "mp-relaxed": () =>
    recorrer(mensaje("relaxed"), {
      decide: "rd=0",
      pregunta: {
        pregunta:
          "Hilo 2 ya vio la bandera. Con `relaxed`, ¿puede leer `dato` en 0?",
        opciones: SI_NO,
        pista:
          "Ver la bandera con `relaxed` no crea ninguna relación con lo que hilo 1 hizo antes.",
        acierto: "Mírala.",
      },
      medido: [MEDIDO.mpRelaxed],
      cierre:
        "Es el problema del principio. Varía tanto entre corridas que un programa así puede pasar todas las pruebas.",
    }),

  "mp-normal": () =>
    recorrer(mensaje("relaxed", true), {
      cierre:
        "Con `dato` normal, `relaxed` no crea orden: los dos accesos a `dato` están en conflicto y sin orden.",
    }),

  flecha: () => {
    const p = mensaje("release-acquire", true);
    const e = ejecuciones(p).find((x) => x.valores.rd === 1)!;
    const f = (t: string, ej: Ejecucion | undefined): PasoTornasol => ({
      texto: t,
      lineas: [],
      foto: foto(p, ej, []),
      codigo: p.codigo,
    });
    return [
      f(
        "**Secuenciado antes:** dentro de un hilo, cada operación va antes que la siguiente.",
        undefined,
      ),
      f(
        "**Sincroniza con:** hilo 2 hace un acquire de `bandera` y lee lo que escribió el release de hilo 1.",
        e,
      ),
      {
        ...f(
          "Encadenadas, forman **ocurre antes**: `dato = 1` ocurre antes que `rd = dato`, de un hilo a otro.",
          e,
        ),
        predice: {
          pregunta: "¿Hay carrera sobre `dato`, que es un `int` normal?",
          opciones: SI_NO,
          respuesta: e.carrera.length ? "si" : "no",
          pista:
            "Una carrera pide dos accesos en conflicto que nada ordene. Sigue las flechas.",
        },
      },
      f(
        "Un solo atómico protege cualquier cantidad de datos normales: release cierra el sobre con todo lo escrito, y acquire lo abre.",
        e,
      ),
    ];
  },

  "mp-release": () =>
    recorrer(mensaje("release-acquire"), {
      decide: "rd=0",
      pregunta: {
        pregunta: "Con release y acquire, ¿puede leer `dato` en 0?",
        opciones: SI_NO,
        pista:
          "`dato = 1` ocurre antes que la lectura, y nadie escribió después.",
        acierto: "Mírala.",
      },
      medido: [MEDIDO.mpRelease],
    }),

  "dos-atomicos": () =>
    recorrer(DOS_ATOMICOS, {
      decide: "dato=7",
      pregunta: {
        pregunta:
          "B vio `b == 1` con acquire y A hizo release sobre `a`. ¿Protege eso a `dato`?",
        opciones: SI_NO,
        respuesta: (e) => (e.carrera.includes("dato") ? "no" : "si"),
        pista: "La sincronización pide el mismo atómico.",
        acierto: "Mírala.",
      },
    }),

  cerrojo: () =>
    recorrer(CERROJO, {
      decide: "rd=1",
      cierre:
        "Tomar un cerrojo que otro soltó es esa misma flecha. Por eso el segundo hilo veía lo escrito dentro de la sección crítica.",
    }),

  "flecha-tail": () =>
    recorrer(celdaSpsc({ tail: "relaxed", head: "release" }), {
      decide: "x=0",
      pregunta: {
        pregunta:
          "`tail_` va con `relaxed`. ¿Puede el consumidor leer la celda sin escribir?",
        opciones: SI_NO,
        respuesta: (e) => (e.permitida ? "si" : "no"),
        pista:
          "Sin release en `tail_`, ver el contador no dice nada de la celda.",
        acierto: "Mírala.",
      },
    }),

  "flecha-head": () =>
    recorrer(celdaSpsc({ tail: "release", head: "relaxed" }), {
      decide: "x=7",
      pregunta: {
        pregunta:
          "`head_` va con `relaxed`, y el consumidor solo «publica un contador». ¿Hay carrera?",
        opciones: SI_NO,
        respuesta: (e) => (e.carrera.length ? "si" : "no"),
        pista:
          "El productor reescribe la celda al ver `head_`. ¿Algo ordena eso con la lectura del consumidor?",
        acierto: "Mírala.",
      },
    }),

  "flechas-bien": () =>
    recorrer(celdaSpsc({ tail: "release", head: "release" }), {
      cierre:
        "Con las dos flechas queda una sola ejecución permitida con sentido: el consumidor lee 7, y solo después se reescribe.",
    }),
};

export type CapituloTornasol = keyof typeof CAPITULOS_TORNASOL;

export const PRUEBAS = [
  { id: "bufer", texto: "Búfer de escritura" },
  { id: "mensaje", texto: "Paso de mensajes" },
  { id: "mensaje-normal", texto: "Mensajes, con dato normal" },
] as const;
export type IdPrueba = (typeof PRUEBAS)[number]["id"];

export const ELECCIONES: readonly { id: Eleccion; texto: string }[] = [
  { id: "relaxed", texto: "relaxed" },
  { id: "release-acquire", texto: "release y acquire" },
  { id: "seq_cst", texto: "seq_cst" },
];

export const pruebaDe = (id: IdPrueba, e: Eleccion) =>
  id === "bufer" ? bufer(e) : mensaje(e, id === "mensaje-normal");

export function probar(id: IdPrueba, e: Eleccion) {
  const p = pruebaDe(id, e);
  const todas = ejecuciones(p);
  const logros: string[] = [];
  const vieja = todas.find((x) => firma(x) === "r1=0, r2=0");
  if (vieja?.permitida) logros.push("los-dos-viejos");
  if (vieja && !vieja.permitida) logros.push("orden-total");
  if (id === "mensaje" && todas.some((x) => x.valores.rd === 0 && !x.permitida))
    logros.push("publica");
  if (todas.some((x) => x.permitida && x.carrera.length))
    logros.push("carrera");
  return { pasos: recorrer(p), logros };
}

export type Operacion = "leer" | "escribir";

export const INSTRUCCIONES = {
  "leer relaxed": { arm: "ldr", x86: "movl" },
  "leer acquire": { arm: "ldapr", x86: "movl" },
  "leer seq_cst": { arm: "ldar", x86: "movl" },
  "escribir relaxed": { arm: "str", x86: "movl" },
  "escribir release": { arm: "stlr", x86: "movl" },
  "escribir seq_cst": { arm: "stlr", x86: "xchgl" },
} as const;

export type ClaveInstruccion = keyof typeof INSTRUCCIONES;

const fotoInstruccion = (
  k: ClaveInstruccion,
  abierta: boolean,
): FotoFichas => ({
  zonas: [
    {
      id: "c",
      titulo: "C++",
      fichas: [{ id: "cpp", titulo: k.replace(" ", ", ") }],
    },
    {
      id: "arm",
      titulo: "ARM64",
      fichas: [
        {
          id: "arm",
          titulo: abierta ? INSTRUCCIONES[k].arm : "?",
          ...(abierta && { estado: "nueva" as const }),
        },
      ],
    },
    {
      id: "x86",
      titulo: "x86-64",
      fichas: [
        {
          id: "x86",
          titulo: abierta ? INSTRUCCIONES[k].x86 : "?",
          ...(abierta && { estado: "nueva" as const }),
        },
      ],
    },
  ],
});

export function pasosInstruccion(k: ClaveInstruccion): PasoTraza<FotoFichas> {
  return {
    texto:
      INSTRUCCIONES[k].x86 === "movl"
        ? `En x86-64, ${k.replace(" ", " ")} es un \`mov\` normal.`
        : "En x86-64 es la única que necesita algo especial: el búfer de escritura debe vaciarse.",
    lineas: [],
    foto: fotoInstruccion(k, true),
    codigo: ["// clang++ -std=c++23 -O2 -S", "// y con -arch x86_64"],
  };
}

export const INSTRUCCIONES_GUION = (): PasoTraza<FotoFichas>[] => {
  const codigo = ["// clang++ -std=c++23 -O2 -S", "// y con -arch x86_64"];
  return [
    {
      texto:
        "Un `mov` es la instrucción común de x86-64 para leer o escribir memoria.",
      lineas: [],
      foto: fotoInstruccion("leer relaxed", true),
      codigo,
    },
    {
      texto: "Mira.",
      lineas: [],
      foto: fotoInstruccion("escribir release", false),
      codigo,
      predice: {
        pregunta:
          "En x86-64, ¿una escritura `release` necesita algo más que un `mov`?",
        opciones: SI_NO,
        respuesta:
          INSTRUCCIONES["escribir release"].x86 === "movl" ? "no" : "si",
        pista:
          "x86 ya da un orden fuerte por hardware, salvo el búfer de escritura.",
      },
    },
    pasosInstruccion("escribir release"),
    pasosInstruccion("escribir seq_cst"),
    {
      texto:
        "**El código con el orden equivocado suele funcionar en x86.** El fallo aparece al llevarlo a ARM. Y el compilador reordena en cualquier arquitectura: tampoco en x86 es seguro.",
      lineas: [],
      foto: fotoInstruccion("leer acquire", true),
      codigo,
    },
  ];
};

interface Caso {
  texto: string;
  lee: string;
  orden: string;
}

export const CASOS: readonly Caso[] = [
  {
    texto: "Un contador de peticiones que se imprime al cerrar",
    lee: "ningún dato normal",
    orden: "relaxed",
  },
  {
    texto: "Un hilo llena un búfer y avisa a otro con un atómico",
    lee: "el búfer",
    orden: "release y acquire",
  },
  {
    texto: "Una bandera que solo pide parar, sin datos detrás",
    lee: "ningún dato normal",
    orden: "relaxed",
  },
  {
    texto: "Un atómico y no sabes qué se lee después",
    lee: "no lo sabes",
    orden: "seq_cst",
  },
];

export function pasosElegir(): PasoTraza<FotoFichas>[] {
  const codigo = [
    "// ¿qué dato normal se lee después de esta operación,",
    "// y qué escritura debe ser visible?",
  ];
  const opciones = ["relaxed", "release y acquire", "seq_cst"].map((o) => ({
    id: o,
    texto: `\`${o}\``,
  }));
  return CASOS.flatMap((c): PasoTraza<FotoFichas>[] => {
    const f = (abierta: boolean): FotoFichas => ({
      zonas: [
        {
          id: "caso",
          titulo: "caso",
          fichas: [
            {
              id: "c",
              titulo: "qué quieres",
              lineas: c.texto.match(/.{1,30}(\s|$)/g)!.map((s) => s.trim()),
            },
          ],
        },
        {
          id: "resp",
          titulo: "la pregunta",
          fichas: abierta
            ? [
                { id: "l", titulo: "se lee después", lineas: [c.lee] },
                { id: "o", titulo: c.orden, estado: "gana" },
              ]
            : [],
        },
      ],
    });
    return [
      {
        texto: "Mira.",
        lineas: [0, 1],
        foto: f(false),
        codigo,
        predice: {
          pregunta: "¿Qué orden usas?",
          opciones,
          respuesta: c.orden,
          pista:
            "Pregunta qué dato normal se lee después. Si ninguno, `relaxed`. Si hay uno, la pareja. Si no lo sabes, no bajes de `seq_cst`.",
        },
      },
      { texto: `Se lee: ${c.lee}.`, lineas: [0, 1], foto: f(true), codigo },
    ];
  });
}
