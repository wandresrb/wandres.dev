import type { Ficha, FotoFichas, Zona } from "./cpp-fichas";
import {
  Grabador,
  type Fallo,
  type PasoTraza,
  type Pregunta,
} from "./cpp-traza";

export type EstadoHilo = "listo" | "duerme" | "fin";

export interface Instr {
  texto: string;
  linea?: number;
  espera?: (m: Maquina, h: Hilo) => string | undefined;
  corre: (m: Maquina, h: Hilo) => string | void;
}

type Reloj = Record<string, number>;

export interface Hilo {
  id: string;
  nombre: string;
  programa: readonly Instr[];
  pc: number;
  r?: number;
  estado: EstadoHilo;
  en?: string;
  repite?: boolean;
  reloj: Reloj;
}

interface Huella {
  hilo: string;
  tic: number;
  escribe: boolean;
  linea: number;
}

export interface Conflicto {
  posicion: string;
  ahora: string;
  antes: string;
  escribe: boolean;
  escribioAntes: boolean;
}

export const FALLOS_HILOS = {
  parados: {
    id: "parados",
    titulo: "Interbloqueo: nadie puede avanzar",
    norma: "[thread.mutex.requirements]",
  },
  dormidos: {
    id: "dormidos",
    titulo: "Todos duermen y nadie avisará",
    norma: "[thread.condition]",
  },
  vacia: {
    id: "vacia",
    titulo: "front sobre una cola vacía: comportamiento indefinido",
    norma: "[sequence.reqmts]",
  },
  terminate: {
    id: "terminate",
    titulo: "std::terminate: el programa se corta",
    norma: "[thread.thread.destr]",
  },
  excepcion: {
    id: "excepcion",
    titulo: "Una excepción salió del hilo: std::terminate",
    norma: "[thread.thread.constr]",
  },
  invariante: {
    id: "invariante",
    titulo: "Otro hilo vio el invariante roto",
    norma: "[thread.mutex]",
  },
} as const satisfies Record<string, Fallo>;

export type FotoHilos = FotoFichas;
export type PasoHilos = PasoTraza<FotoHilos>;

const VENTANA = 6;

export class Maquina {
  readonly hilos: Hilo[] = [];
  readonly mem = new Map<string, number>();
  readonly cerrojos = new Map<string, string | undefined>();
  readonly colas = new Map<string, number[]>();
  readonly dormidos = new Map<string, string[]>();
  readonly conflictos: Conflicto[] = [];
  readonly salida: string[] = [];
  readonly cuentas = new Map<string, string>();
  fallo: Fallo | undefined;
  chocaron = false;
  abierta = false;
  private toque: { hilo: string; destino: string } | undefined;
  private huellas = new Map<string, { w?: Huella; r: Huella[] }>();
  private relojCerrojo = new Map<string, Reloj>();
  private relojAtomico = new Map<string, Reloj>();

  hilo(id: string, nombre: string, programa: readonly Instr[]) {
    this.hilos.push({
      id,
      nombre,
      programa,
      pc: 0,
      estado: "listo",
      reloj: { [id]: 1 },
    });
    return this;
  }

  var(nombre: string, valor: number) {
    this.mem.set(nombre, valor);
    return this;
  }

  cerrojo(nombre: string) {
    this.cerrojos.set(nombre, undefined);
    return this;
  }

  cola(nombre: string, valores: readonly number[] = []) {
    this.colas.set(nombre, [...valores]);
    return this;
  }

  cv(nombre: string) {
    this.dormidos.set(nombre, []);
    return this;
  }

  de(id: string) {
    const h = this.hilos.find((x) => x.id === id);
    if (!h) throw new Error(`No existe el hilo ${id}`);
    return h;
  }

  valor(nombre: string) {
    return this.mem.get(nombre)!;
  }

  actual(h: Hilo) {
    return h.programa[h.pc];
  }

  impedimento(h: Hilo): string | undefined {
    if (h.estado === "fin") return "terminó";
    if (h.estado === "duerme") return `duerme en \`${h.en}\``;
    const i = this.actual(h);
    return i?.espera?.(this, h);
  }

  listos() {
    return this.fallo
      ? []
      : this.hilos.filter((h) => !this.impedimento(h)).map((h) => h.id);
  }

  terminado() {
    return this.hilos.every((h) => h.estado === "fin");
  }

  tocar(h: Hilo, destino: string) {
    this.toque = { hilo: h.id, destino };
  }

  acceso(h: Hilo, posicion: string, escribe: boolean) {
    const reg = this.huellas.get(posicion) ?? { r: [] };
    const previos = escribe
      ? [...reg.r, ...(reg.w ? [reg.w] : [])]
      : reg.w
        ? [reg.w]
        : [];
    const sinOrden = previos.filter(
      (p) => p.hilo !== h.id && (h.reloj[p.hilo] ?? 0) < p.tic,
    );
    for (const p of sinOrden.slice(-1))
      this.conflictos.push({
        posicion,
        ahora: h.nombre,
        antes: this.de(p.hilo).nombre,
        escribe,
        escribioAntes: p.escribe,
      });
    const huella: Huella = {
      hilo: h.id,
      tic: h.reloj[h.id]!,
      escribe,
      linea: h.pc,
    };
    if (escribe) {
      reg.w = huella;
      reg.r = [];
    } else reg.r.push(huella);
    this.huellas.set(posicion, reg);
    h.reloj[h.id]! += 1;
    this.tocar(h, `var-${posicion}`);
  }

  private unir(a: Reloj, b: Reloj | undefined) {
    for (const [k, v] of Object.entries(b ?? {})) a[k] = Math.max(a[k] ?? 0, v);
  }

  atomico(h: Hilo, nombre: string) {
    const r = this.relojAtomico.get(nombre) ?? {};
    this.unir(h.reloj, r);
    this.relojAtomico.set(nombre, { ...h.reloj });
    h.reloj[h.id]! += 1;
    this.tocar(h, `var-${nombre}`);
  }

  tomar(h: Hilo, c: string) {
    this.cerrojos.set(c, h.id);
    this.unir(h.reloj, this.relojCerrojo.get(c));
    this.tocar(h, `cerrojo-${c}`);
  }

  soltar(h: Hilo, c: string) {
    this.cerrojos.set(c, undefined);
    this.relojCerrojo.set(c, { ...h.reloj });
    h.reloj[h.id]! += 1;
    this.tocar(h, `cerrojo-${c}`);
  }

  dormir(h: Hilo, cv: string, c: string) {
    this.soltar(h, c);
    h.estado = "duerme";
    h.en = cv;
    this.dormidos.get(cv)!.push(h.id);
  }

  despertar(id: string, cv: string) {
    const h = this.de(id);
    h.estado = "listo";
    delete h.en;
    const lista = this.dormidos.get(cv)!;
    lista.splice(lista.indexOf(id), 1);
    h.pc += 1;
  }

  paso(id: string) {
    const h = this.de(id);
    const razon = this.impedimento(h);
    if (razon) {
      if (razon.includes("cerrojo")) this.chocaron = true;
      throw new Error(`${h.nombre} no puede avanzar: ${razon}`);
    }
    this.toque = undefined;
    const i = this.actual(h)!;
    const pc = h.pc;
    const texto = i.corre(this, h);
    if (h.pc === pc && h.estado === "listo" && !h.repite) h.pc += 1;
    delete h.repite;
    if (h.estado === "listo" && h.pc >= h.programa.length) h.estado = "fin";
    this.comprobar();
    return { texto, linea: i.linea };
  }

  private comprobar() {
    if (this.fallo || this.terminado() || this.listos().length) return;
    if (this.abierta) return;
    const parados = this.hilos.filter((h) => h.estado === "listo");
    this.fallo = parados.length ? FALLOS_HILOS.parados : FALLOS_HILOS.dormidos;
  }

  caer(f: Fallo) {
    this.fallo = f;
  }

  private ficha(h: Hilo): Ficha {
    const razon = this.impedimento(h);
    const dibujo = h.programa.map((p, k) =>
      h.estado === "fin" || k < h.pc
        ? `✓ ${p.texto}`
        : k === h.pc
          ? `▶ ${p.texto}`
          : `  ${p.texto}`,
    );
    const desde = Math.max(0, Math.min(h.pc - 1, h.programa.length - VENTANA));
    const estado =
      h.estado === "fin"
        ? "terminó"
        : h.estado === "duerme"
          ? "duerme"
          : razon
            ? "bloqueado"
            : "puede avanzar";
    return {
      id: `hilo-${h.id}`,
      titulo: h.r === undefined ? h.nombre : `${h.nombre}, r = ${h.r}`,
      lineas: dibujo.slice(desde, desde + VENTANA),
      estado:
        this.toque?.hilo === h.id
          ? "nueva"
          : h.estado === "duerme" || razon
            ? "apagada"
            : "base",
      etiqueta: estado,
    };
  }

  private compartido(): Ficha[] {
    const nuevo = (id: string) => this.toque?.destino === id;
    return [
      ...[...this.mem].map(([n, v]): Ficha => ({
        id: `var-${n}`,
        titulo: `${n} = ${v}`,
        estado: nuevo(`var-${n}`) ? "nueva" : "base",
      })),
      ...[...this.colas].map(([n, v]): Ficha => ({
        id: `var-${n}`,
        titulo: `${n}: [${v.join(", ")}]`,
        estado: nuevo(`var-${n}`) ? "nueva" : "base",
        etiqueta: v.length ? `${v.length} dentro` : "vacía",
      })),
      ...[...this.cerrojos].map(([n, dueno]): Ficha => {
        const quien = dueno && this.de(dueno).nombre;
        return {
          id: `cerrojo-${n}`,
          titulo: `cerrojo ${n}`,
          estado: quien ? "gana" : "base",
          etiqueta: quien ? `lo tiene ${quien}` : "libre",
        };
      }),
      ...[...this.dormidos].map(([n, l]): Ficha => ({
        id: `cv-${n}`,
        titulo: n,
        etiqueta: l.length
          ? `duermen: ${l.map((i) => this.de(i).nombre).join(", ")}`
          : "nadie duerme",
      })),
      ...[...this.cuentas].map(([n, v]): Ficha => ({
        id: `cuenta-${n}`,
        titulo: `${n}: ${v}`,
      })),
    ];
  }

  foto = (): FotoHilos => {
    const memoria: Zona = {
      id: "compartido",
      titulo: "memoria compartida",
      fichas: this.compartido(),
    };
    const hilos = this.hilos.map((h): Zona => ({
      id: h.id,
      titulo: h.nombre,
      fichas: [this.ficha(h)],
    }));
    const zonas =
      hilos.length === 2
        ? [hilos[0]!, memoria, hilos[1]!]
        : [...hilos, memoria];
    return {
      zonas,
      enlaces: this.toque
        ? [{ desde: `hilo-${this.toque.hilo}`, hacia: this.toque.destino }]
        : [],
      ...(this.salida.length && { salida: [...this.salida] }),
      ...(this.fallo && { fallo: this.fallo }),
    };
  };
}

export const lee = (v: string, linea?: number): Instr => ({
  texto: `lee ${v} a r`,
  ...(linea !== undefined && { linea }),
  corre: (m, h) => {
    m.acceso(h, v, false);
    h.r = m.valor(v);
    return `${h.nombre} lee \`${v}\`: se lleva ${h.r} a su registro.`;
  },
});

export const sumaUno = (linea?: number): Instr => ({
  texto: "suma 1 a r",
  ...(linea !== undefined && { linea }),
  corre: (_m, h) => {
    h.r! += 1;
    return `${h.nombre} suma en su registro: ${h.r}. La memoria no se enteró.`;
  },
});

export const escribe = (v: string, linea?: number): Instr => ({
  texto: `escribe r en ${v}`,
  ...(linea !== undefined && { linea }),
  corre: (m, h) => {
    m.acceso(h, v, true);
    m.mem.set(v, h.r!);
    return `${h.nombre} escribe ${h.r} en \`${v}\`.`;
  },
});

export const incrementoAtomico = (v: string, linea?: number): Instr => ({
  texto: `++${v}, atómico`,
  ...(linea !== undefined && { linea }),
  corre: (m, h) => {
    m.atomico(h, v);
    m.mem.set(v, m.valor(v) + 1);
    return `${h.nombre} sube \`${v}\` a ${m.valor(v)} en un solo paso.`;
  },
});

const ocupado = (c: string) => (m: Maquina, h: Hilo) => {
  const dueno = m.cerrojos.get(c);
  return dueno && dueno !== h.id ? `el cerrojo ${c} lo tiene otro` : undefined;
};

export const toma = (c: string, linea?: number): Instr => ({
  texto: `toma ${c}`,
  ...(linea !== undefined && { linea }),
  espera: ocupado(c),
  corre: (m, h) => {
    m.tomar(h, c);
    return `${h.nombre} toma el cerrojo \`${c}\`.`;
  },
});

export const suelta = (c: string, linea?: number): Instr => ({
  texto: `suelta ${c}`,
  ...(linea !== undefined && { linea }),
  corre: (m, h) => {
    m.soltar(h, c);
    return `${h.nombre} suelta \`${c}\`. Quien esperaba ya puede entrar.`;
  },
});

export const tomaJuntos = (cs: readonly string[], linea?: number): Instr => ({
  texto: `toma ${cs.join(" y ")}`,
  ...(linea !== undefined && { linea }),
  espera: (m, h) =>
    cs.some((c) => ocupado(c)(m, h))
      ? "otro tiene uno de los cerrojos, y este no retiene ninguno"
      : undefined,
  corre: (m, h) => {
    for (const c of cs) m.tomar(h, c);
    return `${h.nombre} toma los dos a la vez, o ninguno.`;
  },
});

export const accion = (
  texto: string,
  corre: Instr["corre"],
  linea?: number,
): Instr => ({ texto, corre, ...(linea !== undefined && { linea }) });

export function ordenes(crear: () => Maquina) {
  const salida: { orden: string; m: Maquina }[] = [];
  const correr = (orden: string) => {
    const m = crear();
    for (const h of orden) m.paso(h);
    return m;
  };
  const visitar = (orden: string) => {
    const m = correr(orden);
    const listos = m.listos();
    if (!listos.length) salida.push({ orden, m });
    for (const h of listos) visitar(orden + h);
  };
  visitar("");
  return salida;
}

type QGuion = Pregunta & {
  acierto: string;
  respuesta: (m: Maquina) => string;
};

export type Accion =
  | { h: string; t?: string }
  | { q: QGuion }
  | { nota: string; linea?: number }
  | { hacer: (m: Maquina) => string | void; linea?: number };

export function guion(
  m: Maquina,
  codigo: readonly string[],
  acciones: readonly Accion[],
): PasoHilos[] {
  const g = new Grabador<FotoHilos>(m.foto);
  const abiertas: { k: number; f: (m: Maquina) => string }[] = [];
  let linea = 0;
  for (const a of acciones) {
    if ("q" in a) {
      const { acierto, respuesta, ...resto } = a.q;
      abiertas.push({ k: g.pasos.length, f: respuesta });
      g.pregunta(linea, { ...resto, acierto });
    } else if ("h" in a) {
      const { texto, linea: l } = m.paso(a.h);
      if (l !== undefined) linea = l;
      g.paso(linea, () => {}, a.t ?? texto ?? "");
    } else if ("nota" in a) {
      if (a.linea !== undefined) linea = a.linea;
      g.paso(linea, () => {}, a.nota);
    } else {
      if (a.linea !== undefined) linea = a.linea;
      g.paso(linea, () => a.hacer(m));
    }
  }
  for (const { k, f } of abiertas)
    g.pasos[k]!.predice = { ...g.pasos[k]!.predice!, respuesta: f(m) };
  const imprime = g.pasos.some((p) => p.foto.salida);
  for (const p of g.pasos) {
    p.codigo = codigo;
    if (imprime) p.foto = { ...p.foto, salida: p.foto.salida ?? [] };
  }
  return g.pasos;
}

const op = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));

export const CODIGO_CONTADOR = [
  "int cuenta = 41;",
  "// los dos hilos corren esto:",
  "++cuenta;",
  "//   lee cuenta a un registro",
  "//   suma 1",
  "//   escribe el registro en cuenta",
];

const incremento = () => [lee("cuenta", 3), sumaUno(4), escribe("cuenta", 5)];

export const contador = (inicial = 41) =>
  new Maquina()
    .var("cuenta", inicial)
    .hilo("a", "hilo a", incremento())
    .hilo("b", "hilo b", incremento());

export const CODIGO_CERROJO = [
  "std::mutex m;",
  "{",
  "    std::scoped_lock guardia(m);  // toma m",
  "    ++cuenta;                     // lee, suma, escribe",
  "}                                 // suelta m",
];

const conCerrojo = () => [
  toma("m", 2),
  lee("cuenta", 3),
  sumaUno(3),
  escribe("cuenta", 3),
  suelta("m", 4),
];

export const contadorConCerrojo = (inicial = 41) =>
  new Maquina()
    .var("cuenta", inicial)
    .cerrojo("m")
    .hilo("a", "hilo a", conCerrojo())
    .hilo("b", "hilo b", conCerrojo());

export const CODIGO_ATOMICO = [
  "std::atomic<int> cuenta{41};",
  "++cuenta;   // indivisible: nadie entra en medio",
];

export const contadorAtomico = (inicial = 41) =>
  new Maquina()
    .var("cuenta", inicial)
    .hilo("a", "hilo a", [incrementoAtomico("cuenta", 1)])
    .hilo("b", "hilo b", [incrementoAtomico("cuenta", 1)]);

export function resultados(crear: () => Maquina, v = "cuenta") {
  const cuenta = new Map<number, number>();
  const todas = ordenes(crear);
  for (const { m } of todas)
    cuenta.set(m.valor(v), (cuenta.get(m.valor(v)) ?? 0) + 1);
  return { total: todas.length, cuenta };
}

export const CORRIDAS_O0 = ["1022896", "992390", "984568", "1008928"];
export const CORRIDAS_O1 = ["2000000", "2000000", "2000000", "2000000"];
export const MILLON = 1_000_000;

const CODIGO_O1 = [
  "// lo que clang -O1 generó para cada hilo",
  "ldr  w9, [x8]            // lee cuenta",
  "add  w9, w9, #1000000    // suma el millón de una vez",
  "str  w9, [x8]            // escribe cuenta",
];

const bucleFundido = () => [
  lee("cuenta", 1),
  accion(
    "suma 1000000 a r",
    (_m, h) => {
      h.r! += MILLON;
      return `${h.nombre} suma el millón entero en su registro.`;
    },
    2,
  ),
  escribe("cuenta", 3),
];

export const fundido = () =>
  new Maquina()
    .var("cuenta", 0)
    .hilo("a", "hilo a", bucleFundido())
    .hilo("b", "hilo b", bucleFundido());

type FotoOrdenes = FotoHilos;

function fichaOrden(orden: string, m: Maquina, v: string): Ficha {
  return { id: orden, titulo: orden, etiqueta: `${v} = ${m.valor(v)}` };
}

function pasosOrdenes(
  crear: () => Maquina,
  codigo: readonly string[],
  muestras: readonly string[],
  q: Omit<QGuion, "respuesta"> & {
    respuesta: (total: Map<number, number>) => string;
  },
  cierre: string,
): PasoHilos[] {
  const { total, cuenta } = resultados(crear);
  const todas = ordenes(crear);
  const vistas: Ficha[] = [];
  const pasos: PasoTraza<FotoOrdenes>[] = [];
  const foto = (conCuenta: boolean): FotoOrdenes => ({
    zonas: [
      { id: "ordenes", titulo: "órdenes corridas", fichas: [...vistas] },
      {
        id: "cuenta",
        titulo: `las ${total} órdenes posibles`,
        fichas: conCuenta
          ? [...cuenta]
              .sort((a, b) => b[1] - a[1])
              .map(([valor, n]) => ({
                id: `r${valor}`,
                titulo: `cuenta = ${valor}`,
                etiqueta: `${n} de ${total} órdenes`,
                estado: "nueva" as const,
              }))
          : [],
      },
    ],
  });
  pasos.push({
    texto: q.acierto,
    lineas: [],
    foto: foto(false),
    predice: {
      pregunta: q.pregunta,
      opciones: q.opciones,
      pista: q.pista,
      respuesta: q.respuesta(cuenta),
    },
    codigo,
  });
  for (const o of muestras) {
    const e = todas.find((x) => x.orden === o)!;
    vistas.push(fichaOrden(o, e.m, "cuenta"));
    pasos.push({
      texto: `El orden \`${o}\` deja \`cuenta\` en ${e.m.valor("cuenta")}.`,
      lineas: [],
      foto: foto(false),
      codigo,
    });
  }
  pasos.push({ texto: cierre, lineas: [], foto: foto(true), codigo });
  return pasos;
}

const COLA_INSEGURA = [
  "if (!c.vacia()) {       // cada método toma el cerrojo",
  "    int x = c.frente();",
  "    c.quita();",
  "}",
];

const conCola = (d: Maquina) => d.colas.get("d")!;

const miraVacia = (linea: number) =>
  accion(
    "vacia(), con cerrojo",
    (m, h) => {
      const hay = conCola(m).length > 0;
      m.tocar(h, "var-d");
      m.cuentas.set(`${h.nombre} vio`, hay ? "hay algo" : "vacía");
      return `${h.nombre} toma el cerrojo, mira y lo suelta: ${hay ? "hay un elemento" : "vacía"}.`;
    },
    linea,
  );

const frente = (linea: number) =>
  accion(
    "frente(), con cerrojo",
    (m, h) => {
      m.tocar(h, "var-d");
      if (!conCola(m).length) {
        m.caer(FALLOS_HILOS.vacia);
        return `${h.nombre} pide el frente de una cola vacía.`;
      }
      h.r = conCola(m)[0]!;
      return `${h.nombre} lee ${h.r}.`;
    },
    linea,
  );

const quita = (linea: number) =>
  accion(
    "quita(), con cerrojo",
    (m, h) => {
      m.tocar(h, "var-d");
      conCola(m).shift();
      return `${h.nombre} saca el elemento.`;
    },
    linea,
  );

const consumidorPartido = () => [miraVacia(0), frente(1), quita(2)];

export const colaPartida = () =>
  new Maquina()
    .cola("d", [7])
    .hilo("a", "hilo a", consumidorPartido())
    .hilo("b", "hilo b", consumidorPartido());

const CODIGO_SACA = [
  "std::optional<int> saca() {",
  "    std::scoped_lock g(m_);",
  "    if (d_.empty()) return std::nullopt;",
  "    int x = d_.front();",
  "    d_.pop_front();",
  "    return x;",
  "}",
];

const saca = () => [
  toma("m", 1),
  accion(
    "mira, lee y saca",
    (m, h) => {
      m.tocar(h, "var-d");
      const x = conCola(m).shift();
      m.cuentas.set(
        `${h.nombre} recibió`,
        x === undefined ? "nada" : String(x),
      );
      return x === undefined
        ? `${h.nombre} encuentra la cola vacía y devuelve \`nullopt\`.`
        : `${h.nombre} comprueba y saca ${x} bajo el mismo cerrojo.`;
    },
    2,
  ),
  suelta("m", 5),
];

export const colaEntera = () =>
  new Maquina()
    .cola("d", [7])
    .cerrojo("m")
    .hilo("a", "hilo a", saca())
    .hilo("b", "hilo b", saca());

const CODIGO_MUEVE = [
  "// invariante: x + y no cambia",
  "{ std::scoped_lock g(b.m); b.x -= monto; }",
  "{ std::scoped_lock g(b.m); b.y += monto; }",
];

const CODIGO_MUEVE_BIEN = [
  "// invariante: x + y no cambia",
  "std::scoped_lock g(b.m);",
  "b.x -= monto;",
  "b.y += monto;",
];

const SUMA = 100;

const cambia = (v: string, d: number, linea: number) =>
  accion(
    `${v} ${d < 0 ? "-" : "+"}= 10`,
    (m, h) => {
      m.acceso(h, v, true);
      m.mem.set(v, m.valor(v) + d);
      return `${h.nombre} deja \`${v}\` en ${m.valor(v)}.`;
    },
    linea,
  );

const auditor = () => [
  toma("m", 0),
  accion(
    "lee x + y",
    (m, h) => {
      m.acceso(h, "x", false);
      m.acceso(h, "y", false);
      const s = m.valor("x") + m.valor("y");
      m.cuentas.set("x + y visto", String(s));
      if (s !== SUMA) m.caer(FALLOS_HILOS.invariante);
      return `${h.nombre} suma ${m.valor("x")} + ${m.valor("y")} = ${s}.`;
    },
    0,
  ),
  suelta("m", 0),
];

export const moverPartido = () =>
  new Maquina()
    .var("x", 60)
    .var("y", 40)
    .cerrojo("m")
    .hilo("a", "mueve", [
      toma("m", 1),
      cambia("x", -10, 1),
      suelta("m", 1),
      toma("m", 2),
      cambia("y", 10, 2),
      suelta("m", 2),
    ])
    .hilo("b", "auditor", auditor());

export const moverEntero = () =>
  new Maquina()
    .var("x", 60)
    .var("y", 40)
    .cerrojo("m")
    .hilo("a", "mueve", [
      toma("m", 1),
      cambia("x", -10, 2),
      cambia("y", 10, 3),
      suelta("m", 3),
    ])
    .hilo("b", "auditor", auditor());

export const CODIGO_TRANSFIERE = [
  "void transfiere(Cuenta& de, Cuenta& a, int monto) {",
  "    std::scoped_lock g1(de.m);",
  "    std::scoped_lock g2(a.m);",
  "    de.saldo -= monto;",
  "    a.saldo += monto;",
  "}",
];

export const CODIGO_TRANSFIERE_JUNTOS = [
  "void transfiere(Cuenta& de, Cuenta& a, int monto) {",
  "    std::scoped_lock g(de.m, a.m);",
  "    de.saldo -= monto;",
  "    a.saldo += monto;",
  "}",
];

const mover = (de: string, a: string, monto: number, l: number) =>
  accion(
    `mueve ${monto} de ${de} a ${a}`,
    (m, h) => {
      m.mem.set(`saldo.${de}`, m.valor(`saldo.${de}`) - monto);
      m.mem.set(`saldo.${a}`, m.valor(`saldo.${a}`) + monto);
      m.tocar(h, `var-saldo.${de}`);
    },
    l,
  );

const cuentas = () =>
  new Maquina()
    .var("saldo.x", 100)
    .var("saldo.y", 100)
    .cerrojo("x")
    .cerrojo("y");

export const transferencias = () =>
  cuentas()
    .hilo("a", "hilo 1", [
      toma("x", 1),
      toma("y", 2),
      mover("x", "y", 10, 3),
      suelta("y", 5),
      suelta("x", 5),
    ])
    .hilo("b", "hilo 2", [
      toma("y", 1),
      toma("x", 2),
      mover("y", "x", 5, 3),
      suelta("x", 5),
      suelta("y", 5),
    ]);

export const transferenciasEnOrden = () =>
  cuentas()
    .hilo("a", "hilo 1", [
      toma("x", 1),
      toma("y", 2),
      mover("x", "y", 10, 3),
      suelta("y", 5),
      suelta("x", 5),
    ])
    .hilo("b", "hilo 2", [
      toma("x", 1),
      toma("y", 2),
      mover("y", "x", 5, 3),
      suelta("y", 5),
      suelta("x", 5),
    ]);

export const transferenciasJuntas = () =>
  cuentas()
    .hilo("a", "hilo 1", [
      tomaJuntos(["x", "y"], 1),
      mover("x", "y", 10, 2),
      suelta("y", 4),
      suelta("x", 4),
    ])
    .hilo("b", "hilo 2", [
      tomaJuntos(["y", "x"], 1),
      mover("y", "x", 5, 2),
      suelta("x", 4),
      suelta("y", 4),
    ]);

export const INTERBLOQUEO_REAL = {
  seguro: "-1499000 1501000",
  dos: "dos: sigue parado a los 3 s",
};

export const TSAN_REAL = [
  "WARNING: ThreadSanitizer: data race",
  "  Write of size 4 by thread T2:",
  "    #0 main::$_1::operator()() const tsan.cpp:9",
  "  Previous write of size 4 by thread T1:",
  "    #0 main::$_0::operator()() const tsan.cpp:8",
  "2000",
  "ThreadSanitizer: reported 1 warnings",
];

export const CODIGO_CREAR = [
  "int main() {",
  "    std::thread t(trabajar);",
  "    // main sigue, y t corre a la vez",
  "    t.join();           // espera a que t termine",
  "}",
];

export const CODIGO_SIN_JOIN = [
  "int main() {",
  "    std::thread t(trabajar);",
  '    std::println("antes del destructor");',
  "}   // destructor de t, sin join ni detach",
];

export const CODIGO_JTHREAD = [
  "int main() {",
  "    std::jthread t(trabajar);",
  '    std::println("antes del destructor");',
  "}   // el destructor pide parar y hace join",
];

export const CODIGO_LANZA = [
  "try {",
  '    std::jthread t([] { throw std::runtime_error("en el hilo"); });',
  "} catch (...) {",
  '    std::println("main la capturo");',
  "}",
];

const trabajo = (linea: number) =>
  accion(
    "trabajar()",
    (m) => {
      m.mem.set("hecho", 1);
      return "`trabajar` corre en su propio hilo.";
    },
    linea,
  );

const unir = (t: string, linea: number) =>
  ({
    texto: `join ${t}`,
    linea,
    espera: (m) =>
      m.de(t).estado === "fin" ? undefined : `espera a que ${t} termine`,
    corre: () => "`join` vuelve: el hilo ya terminó.",
  }) satisfies Instr;

export const hiloConJoin = () =>
  new Maquina()
    .var("hecho", 0)
    .hilo("a", "main", [
      accion("crea t", () => "Nace un hilo. Ahora hay dos flujos a la vez.", 1),
      unir("b", 3),
    ])
    .hilo("b", "t", [trabajo(1)]);

const SIN_JOIN = () =>
  new Maquina()
    .var("hecho", 0)
    .hilo("a", "main", [
      accion("crea t", () => "Nace un hilo.", 1),
      accion(
        "imprime",
        (m) => {
          m.salida.push("antes del destructor");
        },
        2,
      ),
      accion(
        "destruye t",
        (m) => {
          m.salida.push("libc++abi: terminating");
          m.caer(FALLOS_HILOS.terminate);
          return "El destructor ve un hilo sin `join`, y corta el programa.";
        },
        3,
      ),
    ])
    .hilo("b", "t", [trabajo(1)]);

const CON_JTHREAD = () =>
  new Maquina()
    .var("hecho", 0)
    .hilo("a", "main", [
      accion("crea t", () => "Nace un hilo.", 1),
      accion(
        "imprime",
        (m) => {
          m.salida.push("antes del destructor");
        },
        2,
      ),
      unir("b", 3),
    ])
    .hilo("b", "t", [trabajo(1)]);

const LANZA = () =>
  new Maquina()
    .hilo("a", "main", [
      accion("crea t", () => "Nace un hilo dentro del `try`.", 1),
      unir("b", 3),
    ])
    .hilo("b", "t", [
      accion(
        "throw",
        (m) => {
          m.salida.push(
            "libc++abi: terminating due to uncaught exception of type std::runtime_error: en el hilo",
          );
          m.caer(FALLOS_HILOS.excepcion);
          return "La excepción sale de la función del hilo. La pila de `main` es otra: su `catch` no la ve.";
        },
        1,
      ),
    ]);

export const CODIGO_COLA = [
  "void poner(int x) {",
  "    std::unique_lock lk(m_);",
  "    no_llena_.wait(lk, [&] { return d_.size() < cap_; });",
  "    d_.push_back(x);",
  "    lk.unlock();",
  "    no_vacia_.notify_one();",
  "}",
  "int sacar() {",
  "    std::unique_lock lk(m_);",
  "    no_vacia_.wait(lk, [&] { return !d_.empty(); });",
  "    int x = d_.front();",
  "    d_.pop_front();",
  "    lk.unlock();",
  "    no_llena_.notify_one();",
  "}",
];

const CODIGO_COLA_IF = CODIGO_COLA.map((l, k) =>
  k === 9 ? "    if (d_.empty()) no_vacia_.wait(lk);   // un if" : l,
);

function espera(
  c: string,
  cv: string,
  texto: string,
  cumple: (m: Maquina) => boolean,
  linea: number,
  o: { bucle: boolean } = { bucle: true },
): Instr[] {
  const mira: Instr = {
    texto: `mira: ¿${texto}?`,
    linea,
    corre: (m, h) => {
      const si = cumple(m);
      m.tocar(h, "var-d");
      h.pc += si ? 3 : 1;
      return `${h.nombre} mira el dato: ${si ? "se cumple y sigue" : "no se cumple"}.`;
    },
  };
  const duerme: Instr = {
    texto: "wait: suelta y duerme",
    linea,
    corre: (m, h) => {
      m.dormir(h, cv, c);
      return `${h.nombre} suelta el cerrojo y se duerme, como un solo paso.`;
    },
  };
  const retoma: Instr = {
    texto: `retoma ${c}`,
    linea,
    espera: ocupado(c),
    corre: (m, h) => {
      m.tomar(h, c);
      h.pc += o.bucle ? -2 : 1;
      return o.bucle
        ? `${h.nombre} recupera el cerrojo y vuelve a mirar.`
        : `${h.nombre} recupera el cerrojo. Con un \`if\`, no vuelve a mirar.`;
    },
  };
  return [mira, duerme, retoma];
}

const avisa = (cv: string, linea: number, todos = false): Instr => ({
  texto: `${todos ? "notify_all" : "notify_one"} ${cv}`,
  linea,
  corre: (m, h) => {
    const lista = [...m.dormidos.get(cv)!];
    m.tocar(h, `cv-${cv}`);
    if (!lista.length)
      return `${h.nombre} avisa, y nadie duerme: el aviso se pierde.`;
    const elegidos = todos ? lista : lista.slice(0, 1);
    for (const id of elegidos) m.despertar(id, cv);
    return `${h.nombre} despierta a ${elegidos.map((i) => m.de(i).nombre).join(", ")}.`;
  },
});

const pone = (x: number, linea: number) =>
  accion(
    `pone ${x}`,
    (m, h) => {
      m.tocar(h, "var-d");
      conCola(m).push(x);
    },
    linea,
  );

const sacaUno = (linea: number) =>
  accion(
    "saca el frente",
    (m, h) => {
      m.tocar(h, "var-d");
      if (!conCola(m).length) {
        m.caer(FALLOS_HILOS.vacia);
        return `${h.nombre} sigue adelante con la cola vacía.`;
      }
      const x = conCola(m).shift()!;
      m.salida.push(`${h.nombre} sacó ${x}`);
      return `${h.nombre} saca ${x}.`;
    },
    linea,
  );

const productor = (x: number, cap: number) => [
  toma("m", 1),
  ...espera("m", "no_llena", "cabe", (m) => conCola(m).length < cap, 2),
  pone(x, 3),
  suelta("m", 4),
  avisa("no_vacia", 5),
];

const consumidor = (o: { bucle: boolean } = { bucle: true }) => [
  toma("m", 8),
  ...espera("m", "no_vacia", "hay algo", (m) => conCola(m).length > 0, 9, o),
  sacaUno(10),
  suelta("m", 12),
  avisa("no_llena", 13),
];

const baseCola = (d: readonly number[] = []) =>
  new Maquina().cola("d", d).cerrojo("m").cv("no_llena").cv("no_vacia");

export const colaLlena = () =>
  baseCola([5])
    .hilo("a", "productor", productor(6, 1))
    .hilo("b", "consumidor", consumidor());

export function dosConsumidores(o: { bucle: boolean }) {
  const m = baseCola()
    .hilo("a", "consumidor 1", consumidor(o))
    .hilo("b", "productor", productor(7, 4))
    .hilo("c", "consumidor 2", consumidor(o));
  m.abierta = true;
  return m;
}

const CODIGO_GIRA = [
  "while (cola.vacia()) { }   // mira sin parar",
  "usar(cola.frente());",
];

const girar = () =>
  new Maquina()
    .var("listo", 0)
    .hilo("a", "consumidor", [
      accion(
        "mira, otra vez",
        (m, h) => {
          if (m.valor("listo")) {
            m.cuentas.set("vueltas", m.cuentas.get("vueltas") ?? "0");
            return `${h.nombre} por fin ve el dato.`;
          }
          m.cuentas.set(
            "vueltas",
            String(Number(m.cuentas.get("vueltas") ?? 0) + 1),
          );
          h.repite = true;
          return `${h.nombre} mira: nada. Un núcleo ocupado para esto.`;
        },
        0,
      ),
      accion("usa el dato", () => "Por fin hay trabajo.", 1),
    ])
    .hilo("b", "productor", [
      accion(
        "pone el dato",
        (m) => {
          m.mem.set("listo", 1);
          return "El productor pone el dato.";
        },
        0,
      ),
    ]);

const CODIGO_AVISO = [
  "// el productor llegó primero",
  "d.push_back(5);  cv.notify_one();",
  "// y después llega el consumidor",
  "cv.wait(lk);                               // (1)",
  "cv.wait(lk, [&] { return !d.empty(); });   // (2)",
];

const consumidorTarde = (conCondicion: boolean, linea: number) => [
  toma("m", linea),
  ...(conCondicion
    ? espera("m", "cv", "hay algo", (m) => conCola(m).length > 0, linea)
    : [
        {
          texto: "wait: suelta y duerme",
          linea,
          corre: (m: Maquina, h: Hilo) => {
            m.dormir(h, "cv", "m");
            return `${h.nombre} se duerme sin mirar el dato.`;
          },
        } satisfies Instr,
        {
          texto: "retoma m",
          linea,
          corre: () => {},
        } satisfies Instr,
      ]),
  sacaUno(linea),
  suelta("m", linea),
];

export const avisoTemprano = (conCondicion: boolean) =>
  new Maquina()
    .cola("d")
    .cerrojo("m")
    .cv("cv")
    .hilo(
      "a",
      "consumidor",
      consumidorTarde(conCondicion, conCondicion ? 4 : 3),
    )
    .hilo("b", "productor", [
      toma("m", 1),
      pone(5, 1),
      suelta("m", 1),
      avisa("cv", 1),
    ]);

const CODIGO_SIN_CERROJO = [
  "// consumidor",
  "cv.wait(lk, [&] { return listo.load(); });",
  "// productor: listo es atómico, y aun así está mal",
  "listo.store(true);",
  "cv.notify_one();",
];

const CODIGO_CON_CERROJO = [
  "// consumidor",
  "cv.wait(lk, [&] { return listo.load(); });",
  "// productor",
  "{ std::scoped_lock g(m); listo.store(true); }",
  "cv.notify_one();",
];

const esperaListo = () => [
  toma("m", 1),
  ...espera("m", "cv", "listo", (m) => m.valor("listo") === 1, 1),
  accion("sigue", () => "El consumidor sigue.", 1),
  suelta("m", 1),
];

const ponerListo = (linea: number) =>
  accion(
    "listo = true",
    (m, h) => {
      m.mem.set("listo", 1);
      m.tocar(h, "var-listo");
      return `${h.nombre} pone \`listo\`.`;
    },
    linea,
  );

export const banderaSinCerrojo = () =>
  new Maquina()
    .var("listo", 0)
    .cerrojo("m")
    .cv("cv")
    .hilo("a", "consumidor", esperaListo())
    .hilo("b", "productor", [ponerListo(3), avisa("cv", 4)]);

export const banderaConCerrojo = () =>
  new Maquina()
    .var("listo", 0)
    .cerrojo("m")
    .cv("cv")
    .hilo("a", "consumidor", esperaListo())
    .hilo("b", "productor", [
      toma("m", 3),
      ponerListo(3),
      suelta("m", 3),
      avisa("cv", 4),
    ]);

const CODIGO_CERRAR = [
  "// tres trabajadores:",
  "cv.wait(lk, [&] { return cerrando; });",
  "// quien cierra:",
  "{ std::scoped_lock g(m); cerrando = true; }",
  "cv.notify_all();",
];

const trabajador = () => [
  toma("m", 1),
  ...espera("m", "cv", "cerrando", (m) => m.valor("cerrando") === 1, 1),
  suelta("m", 1),
];

export const cerrar = (todos: boolean) =>
  new Maquina()
    .var("cerrando", 0)
    .cerrojo("m")
    .cv("cv")
    .hilo("a", "t1", trabajador())
    .hilo("b", "t2", trabajador())
    .hilo("c", "t3", trabajador())
    .hilo("d", "cierra", [
      toma("m", 3),
      accion(
        "cerrando = true",
        (m, h) => {
          m.mem.set("cerrando", 1);
          m.tocar(h, "var-cerrando");
        },
        3,
      ),
      suelta("m", 3),
      avisa("cv", 4, todos),
    ]);

const CODIGO_PARAR = [
  "std::condition_variable_any cv;",
  "std::jthread t([&](std::stop_token st) {",
  "    std::unique_lock lk(m);",
  "    bool hay_dato = cv.wait(lk, st, [&] { return hay; });",
  "    if (!hay_dato) return;      // nos pidieron parar",
  "    trabajar();",
  "});",
  "// el destructor de t llama a request_stop() y hace join",
];

export const PARAR_REAL = "wait devolvio false";

export const parar = () =>
  new Maquina()
    .var("hay", 0)
    .var("parar", 0)
    .cerrojo("m")
    .cv("cv")
    .hilo("a", "t", [
      toma("m", 2),
      ...espera(
        "m",
        "cv",
        "hay dato, o piden parar",
        (m) => m.valor("hay") === 1 || m.valor("parar") === 1,
        3,
      ),
      accion(
        "wait devuelve",
        (m, h) => {
          const r = m.valor("hay") === 1;
          m.salida.push(`wait devolvio ${r}`);
          h.r = r ? 1 : 0;
        },
        4,
      ),
      suelta("m", 4),
    ])
    .hilo("b", "main", [
      accion(
        "request_stop()",
        (m, h) => {
          m.mem.set("parar", 1);
          m.tocar(h, "var-parar");
          for (const id of [...m.dormidos.get("cv")!]) m.despertar(id, "cv");
          return "El destructor pide parar. Eso despierta a quien espera con el token.";
        },
        7,
      ),
    ]);

type Capitulos = Record<string, () => PasoHilos[]>;

const CODIGO_LECTORES = [
  "std::shared_mutex m;",
  "// cada lector",
  "std::shared_lock lk(m);",
  "usar(dato);",
  "// el escritor",
  "std::unique_lock lk(m);",
  "dato = 7;",
];

function pasosLectores(): PasoHilos[] {
  let juntos = 0;
  let esperaEscritor = false;
  const entra: Instr = {
    texto: "toma m para leer",
    linea: 2,
    espera: (m) => (m.valor("escritores") ? "hay un escritor" : undefined),
    corre: (m, h) => {
      m.mem.set("lectores", m.valor("lectores") + 1);
      juntos = Math.max(juntos, m.valor("lectores"));
      m.tocar(h, "var-lectores");
      return `${h.nombre} entra a leer.`;
    },
  };
  const sale: Instr = {
    texto: "suelta m",
    linea: 3,
    corre: (m, h) => {
      m.mem.set("lectores", m.valor("lectores") - 1);
      m.tocar(h, "var-lectores");
      return `${h.nombre} sale.`;
    },
  };
  const escribe: Instr = {
    texto: "toma m para escribir",
    linea: 5,
    espera: (m) => (m.valor("lectores") ? "hay lectores dentro" : undefined),
    corre: (m, h) => {
      m.mem.set("escritores", 1);
      m.tocar(h, "var-escritores");
      return "Sin lectores dentro, el escritor entra solo.";
    },
  };
  const m = new Maquina()
    .var("lectores", 0)
    .var("escritores", 0)
    .hilo("a", "lector 1", [entra, sale])
    .hilo("b", "lector 2", [entra, sale])
    .hilo("c", "escritor", [escribe]);
  return guion(m, CODIGO_LECTORES, [
    {
      nota: "`std::shared_mutex` (C++17) tiene dos formas de entrar: para leer y para escribir.",
    },
    { h: "a" },
    {
      q: {
        pregunta: "El lector 1 está dentro. ¿Puede entrar el lector 2?",
        opciones: op([
          ["si", "Sí: leer a la vez no choca"],
          ["no", "No: espera, como con un `mutex`"],
        ]),
        respuesta: () => (juntos === 2 ? "si" : "no"),
        pista: "Dos lecturas no son un conflicto: ninguna escribe.",
        acierto: "Entra.",
      },
    },
    { h: "b" },
    {
      q: {
        pregunta: "Hay dos lectores dentro. ¿Puede entrar el escritor?",
        opciones: op([
          ["no", "No: espera a que salgan"],
          ["si", "Sí: tiene prioridad"],
        ]),
        respuesta: () => (esperaEscritor ? "no" : "si"),
        pista: "Una escritura junto a una lectura sería una carrera.",
        acierto: "Lo intenta.",
      },
    },
    {
      hacer: (x) => {
        esperaEscritor = Boolean(x.impedimento(x.de("c")));
        return "El escritor espera. Si los lectores no paran de llegar, puede esperar mucho.";
      },
    },
    { h: "a" },
    { h: "b" },
    { h: "c" },
    {
      nota: "Parece siempre mejor que un `mutex`, y no lo es: cuesta más y, con secciones cortas, puede rendir peor. Mide antes.",
    },
  ]);
}

const CODIGO_SEMAFORO = [
  "std::counting_semaphore<2> sitios(2);",
  "// cada hilo",
  "sitios.acquire();",
  "trabajar();",
  "sitios.release();",
];

function pasosSemaforo(): PasoHilos[] {
  let espero = false;
  const pide: Instr = {
    texto: "acquire",
    linea: 2,
    espera: (m) => (m.valor("sitios") ? undefined : "no quedan sitios"),
    corre: (m, h) => {
      m.mem.set("sitios", m.valor("sitios") - 1);
      m.tocar(h, "var-sitios");
      return `${h.nombre} toma un sitio.`;
    },
  };
  const deja: Instr = {
    texto: "release",
    linea: 4,
    corre: (m, h) => {
      m.mem.set("sitios", m.valor("sitios") + 1);
      m.tocar(h, "var-sitios");
      return `${h.nombre} termina y devuelve su sitio.`;
    },
  };
  const m = new Maquina()
    .var("sitios", 2)
    .hilo("a", "hilo a", [pide, deja])
    .hilo("b", "hilo b", [pide, deja])
    .hilo("c", "hilo c", [pide, deja]);
  return guion(m, CODIGO_SEMAFORO, [
    {
      nota: "Un **semáforo** es un contador de sitios libres. Aquí hay dos, y tres hilos los quieren.",
    },
    { h: "a" },
    { h: "b" },
    {
      q: {
        pregunta: "Quedan 0 sitios. ¿Qué hace el hilo c con `acquire`?",
        opciones: op([
          ["espera", "Espera a que alguien devuelva uno"],
          ["entra", "Entra igual, y el contador baja a -1"],
        ]),
        respuesta: () => (espero ? "espera" : "entra"),
        pista: "El semáforo existe para limitar cuántos entran.",
        acierto: "Lo intenta.",
      },
    },
    {
      hacer: (x) => {
        espero = Boolean(x.impedimento(x.de("c")));
        return "El hilo c espera, sin cerrojo ni condición escritos a mano.";
      },
    },
    { h: "a" },
    { h: "c" },
    { h: "b" },
    { h: "c" },
  ]);
}

export const CAPITULOS_HILOS = {
  lectores: pasosLectores,
  semaforo: pasosSemaforo,
  crear: () =>
    guion(hiloConJoin(), CODIGO_CREAR, [{ h: "a" }, { h: "b" }, { h: "a" }]),

  "sin-join": () =>
    guion(SIN_JOIN(), CODIGO_SIN_JOIN, [
      { h: "a" },
      { h: "a" },
      {
        q: {
          pregunta: "Termina `main` y nadie llamó a `join`. ¿Qué pasa?",
          opciones: op([
            ["espera", "El destructor espera al hilo"],
            ["sigue", "El hilo sigue suelto"],
            ["corta", "El programa se corta"],
          ]),
          respuesta: (m) => (m.fallo ? "corta" : "espera"),
          pista:
            "Un `std::thread` no decide por ti. Sin `join` ni `detach` su destructor no tiene qué hacer.",
          acierto: "Corre el destructor.",
        },
      },
      { h: "a" },
    ]),

  jthread: () =>
    guion(CON_JTHREAD(), CODIGO_JTHREAD, [
      { h: "a" },
      { h: "a" },
      {
        nota: "`main` termina. El destructor de `std::jthread` espera: `main` no puede seguir hasta que `t` acabe.",
        linea: 3,
      },
      { h: "b" },
      { h: "a" },
    ]),

  "excepcion-hilo": () =>
    guion(LANZA(), CODIGO_LANZA, [
      { h: "a" },
      {
        q: {
          pregunta: "`t` lanza. ¿Imprime `main la capturo`?",
          opciones: op([
            ["si", "Sí: la excepción cruza al `try`"],
            ["no", "No: el programa se corta"],
          ]),
          respuesta: (m) =>
            m.salida.includes("main la capturo") ? "si" : "no",
          pista:
            "Cada hilo tiene su propia pila, y una excepción solo sube por la suya.",
          acierto: "Corre el `throw`.",
        },
      },
      { h: "b" },
    ]),

  perdida: () =>
    guion(contador(), CODIGO_CONTADOR, [
      {
        nota: "`cuenta` vale 41. `++cuenta` parece una operación y son tres. Modelo: un paso a la vez, cada hilo en su orden.",
      },
      { h: "a" },
      { h: "b" },
      { h: "a" },
      { h: "b" },
      {
        q: {
          pregunta:
            "Los dos tienen 42 en su registro. Cuando los dos escriban, ¿cuánto vale `cuenta`?",
          opciones: op([
            ["42", "42"],
            ["43", "43"],
          ]),
          respuesta: (m) => String(m.valor("cuenta")),
          pista:
            "Escribir no suma: copia el registro en la memoria. Los dos registros tienen lo mismo.",
          acierto: "Escribe el primero.",
        },
      },
      { h: "a" },
      {
        h: "b",
        t: "Dos incrementos, y solo subió uno: la escritura de b pisó la de a.",
      },
    ]),

  todas: () =>
    pasosOrdenes(
      contador,
      CODIGO_CONTADOR,
      ["aaabbb", "abaabb", "ababab", "bbbaaa"],
      {
        pregunta:
          "Tres pasos por hilo dan 20 órdenes posibles. ¿Cuántas dejan `cuenta` en 43, sin perder nada?",
        opciones: op([
          ["2", "2"],
          ["10", "10"],
          ["20", "20"],
        ]),
        respuesta: (c) => String(c.get(43)),
        pista:
          "Para no perder nada, b debe leer después de que a haya escrito, o al revés. Cuenta cuántas veces ocurre.",
        acierto: "Prueba algunas.",
      },
      "Solo se salva si un hilo termina entero antes de que el otro empiece. Son órdenes del modelo: con una carrera, la norma no promete ni siquiera eso ([intro.races]).",
    ),

  "corridas-reales": () => {
    const m = contador(0);
    const lineas = (l: readonly string[]) => l.forEach((x) => m.salida.push(x));
    return guion(
      m,
      [
        "// clang++ -std=c++23 -O0 perdidas.cpp",
        "// dos hilos, un millón de ++cuenta cada uno",
      ],
      [
        {
          q: {
            pregunta:
              "Dos hilos suman un millón cada uno, y el programa corre cuatro veces. ¿Qué esperas?",
            opciones: op([
              ["igual", "Las cuatro dan 2000000"],
              ["distinto", "Cada corrida da otro número"],
            ]),
            respuesta: () =>
              new Set(CORRIDAS_O0).size > 1 ? "distinto" : "igual",
            pista:
              "Cada corrida es otro reparto de los hilos entre los núcleos.",
            acierto: "Corre.",
          },
        },
        {
          hacer: () => {
            lineas(CORRIDAS_O0);
            return "Cuatro corridas reales en un Apple M4 con `-O0`, no en el modelo. Cada una da otro número, y en tu máquina serán otros.";
          },
        },
      ],
    );
  },

  o1: () =>
    guion(fundido(), CODIGO_O1, [
      {
        nota: "Con `-O1`, clang funde cada bucle en una suma: lee, suma un millón y escribe. Tres pasos en vez de seis millones.",
      },
      { h: "a" },
      { h: "a" },
      { h: "a" },
      {
        q: {
          pregunta:
            "Si b corre ahora, el total sale bien. ¿Quedó arreglado el programa?",
          opciones: op([
            ["si", "Sí: el optimizador lo arregló"],
            ["no", "No: sigue siendo una carrera"],
          ]),
          respuesta: (m) => (m.conflictos.length ? "no" : "si"),
          pista:
            "Mira el registro de accesos: dos hilos tocan `cuenta`, y nada dice quién va antes.",
          acierto: "Corre b.",
        },
      },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      {
        hacer: (m) => {
          CORRIDAS_O1.forEach((x) => m.salida.push(x));
          return "Las cuatro corridas reales de `-O1` dieron 2000000: la ventana es tan pequeña que casi nunca se abre. Sigue mal: acertar no es correcto.";
        },
      },
    ]),

  tsan: () =>
    guion(
      contador(0),
      [
        "// clang++ -std=c++23 -g -fsanitize=thread tsan.cpp",
        ...CODIGO_CONTADOR.slice(1),
      ],
      [
        {
          nota: "ThreadSanitizer apunta quién tocó qué, y qué ordena a qué. Aquí a termina antes de que b empiece.",
        },
        { h: "a" },
        { h: "a" },
        { h: "a" },
        { h: "b" },
        { h: "b" },
        {
          q: {
            pregunta: "El resultado será correcto. ¿ThreadSanitizer avisa?",
            opciones: op([
              ["no", "No: salió bien"],
              ["si", "Sí: nada ordena esas escrituras"],
            ]),
            respuesta: (m) =>
              m.conflictos.some((c) => c.escribe && c.escribioAntes)
                ? "si"
                : "no",
            pista:
              "No juzga el resultado, sino si algo establece qué acceso va antes.",
            acierto: "Escribe b.",
          },
        },
        { h: "b" },
        {
          hacer: (m) => {
            TSAN_REAL.forEach((x) => m.salida.push(x));
            return "La salida real, recortada. Imprimió 2000, el total correcto, y avisó igual. Solo ve lo que corrió.";
          },
        },
      ],
    ),

  cerrojo: () =>
    guion(contadorConCerrojo(), CODIGO_CERROJO, [
      { h: "a" },
      {
        q: {
          pregunta: "b pide `m`, y lo tiene a. ¿Qué hace b?",
          opciones: op([
            ["entra", "Entra igual"],
            ["duerme", "Se duerme hasta que lo suelten"],
            ["falla", "`lock` falla y sigue"],
          ]),
          respuesta: (m) => (m.impedimento(m.de("b")) ? "duerme" : "entra"),
          pista:
            "Un cerrojo deja pasar a un hilo a la vez. Los demás esperan en la puerta.",
          acierto:
            "b se queda en la puerta: es el trozo que solo uno recorre, la sección crítica.",
        },
      },
      { h: "a" },
      { h: "a" },
      { h: "a" },
      { h: "a" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      {
        h: "b",
        t: "`cuenta` subió dos veces: 43. Soltar también ordena: b vio todo lo que a escribió.",
      },
    ]),

  guardia: () => {
    const m = new Maquina()
      .var("cuenta", 41)
      .cerrojo("m")
      .hilo("a", "hilo a", [
        toma("m", 0),
        accion(
          "lanza",
          (_m, h) => {
            h.pc = h.programa.length;
            h.estado = "fin";
            return "Salta una excepción. `unlock` nunca corre.";
          },
          1,
        ),
        suelta("m", 2),
      ])
      .hilo("b", "hilo b", [toma("m", 0), suelta("m", 2)]);
    return guion(
      m,
      ["m.lock();", "trabajar();   // lanza", "m.unlock();  // no llega"],
      [
        { h: "a" },
        { h: "a" },
        {
          nota: "a terminó con el cerrojo en la mano. b espera para siempre. Con una guardia, el destructor lo habría soltado al salir, como cualquier recurso de RAII.",
        },
      ],
    );
  },

  atomico: () =>
    guion(contadorAtomico(), CODIGO_ATOMICO, [
      { h: "a" },
      {
        q: {
          pregunta:
            "¿Hay algún orden de `std::atomic<int>` que pierda una subida?",
          opciones: op([
            ["no", "No"],
            ["si", "Sí"],
          ]),
          respuesta: () =>
            resultados(contadorAtomico).cuenta.size === 1 ? "no" : "si",
          pista: "Un paso indivisible no tiene un medio donde colarse.",
          acierto: "Corre b.",
        },
      },
      {
        h: "b",
        t: "43, en todas las órdenes. Sirve para **un** valor: dos valores que deben ir juntos necesitan un cerrojo.",
      },
    ]),

  comprobar: () =>
    guion(colaPartida(), COLA_INSEGURA, [
      {
        nota: "Cada método toma el cerrojo y la cola tiene un elemento. Dos hilos quieren sacarlo.",
      },
      { h: "a" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      {
        q: {
          pregunta:
            "a vio que había algo, y b se lo llevó. ¿Qué pasa cuando a sigue?",
          opciones: op([
            ["vacia", "Pide el frente de una cola vacía"],
            ["espera", "Espera a que llegue otro"],
            ["ok", "Lee el 7"],
          ]),
          respuesta: (m) => (m.fallo?.id === "vacia" ? "vacia" : "ok"),
          pista:
            "a decide con lo que vio hace un rato, no con lo que hay ahora.",
          acierto: "a sigue.",
        },
      },
      { h: "a" },
      {
        hacer: (m) =>
          m.conflictos.length
            ? "Hay carrera de datos."
            : "Todo acceso fue bajo cerrojo: no hay carrera de datos y TSan callaría. El fallo es de lógica: **comprobar y actuar**, una **condición de carrera**.",
      },
    ]),

  "saca-entero": () =>
    guion(colaEntera(), CODIGO_SACA, [
      { h: "a" },
      { h: "a" },
      { h: "a" },
      {
        q: {
          pregunta: "¿Qué recibe b?",
          opciones: op([
            ["nada", "`nullopt`: nada"],
            ["7", "7"],
            ["ub", "Comportamiento indefinido"],
          ]),
          respuesta: (m) =>
            m.fallo
              ? "ub"
              : m.cuentas.get("hilo b recibió") === "nada"
                ? "nada"
                : "7",
          pista:
            "b comprueba y actúa dentro del mismo cerrojo: mira la cola de ahora.",
          acierto: "Corre b.",
        },
      },
      { h: "b" },
      { h: "b" },
      {
        h: "b",
        t: "Comprobar y actuar van en la misma sección crítica: la interfaz ofrece la operación completa.",
      },
    ]),

  invariante: () =>
    guion(moverPartido(), CODIGO_MUEVE, [
      {
        nota: "Regla: `x + y` vale siempre 100. Cada escritura va bajo cerrojo.",
      },
      { h: "a" },
      { h: "a" },
      { h: "a" },
      {
        q: {
          pregunta:
            "`mueve` soltó el cerrojo entre las dos escrituras. Si entra el auditor ahora, ¿qué suma ve?",
          opciones: op([
            ["100", "100"],
            ["90", "90"],
          ]),
          respuesta: (m) => m.cuentas.get("x + y visto") ?? "",
          pista: "x ya perdió 10 e y aún no los recibió.",
          acierto: "Entra el auditor.",
        },
      },
      { h: "b" },
      { h: "b" },
    ]),

  "invariante-bien": () =>
    guion(moverEntero(), CODIGO_MUEVE_BIEN, [
      { h: "a" },
      {
        h: "a",
        t: "Dentro de la sección crítica la regla está rota un momento: `x + y` da 90. Nadie puede mirar.",
      },
      { h: "a" },
      { h: "a", t: "Al soltar, la regla está restablecida." },
      {
        h: "b",
        t: "El auditor ve 100. Un cerrojo protege una **regla**, no una variable.",
      },
      { h: "b" },
    ]),

  interbloqueo: () =>
    guion(transferencias(), CODIGO_TRANSFIERE, [
      {
        nota: "Hilo 1 llama a `transfiere(x, y, 10)` y hilo 2 a `transfiere(y, x, 5)`.",
      },
      { h: "a" },
      {
        q: {
          pregunta: "Hilo 2 toma `y`. ¿Qué pasa después?",
          opciones: op([
            ["parados", "Nadie puede avanzar"],
            ["ok", "Terminan los dos"],
          ]),
          respuesta: (m) => (m.fallo?.id === "parados" ? "parados" : "ok"),
          pista:
            "Hilo 1 necesita `y`. Hilo 2 necesita `x`. ¿Alguno suelta lo que tiene?",
          acierto: "Toma `y`.",
        },
      },
      {
        h: "b",
        t: "Cada uno tiene lo que el otro necesita. El programa real se queda parado, sin gastar CPU: un **interbloqueo**.",
      },
    ]),

  "interbloqueo-juntos": () =>
    guion(transferenciasJuntas(), CODIGO_TRANSFIERE_JUNTOS, [
      { h: "a" },
      {
        hacer: () => {
          const c = ordenes(transferenciasJuntas).filter(
            (o) => o.m.fallo,
          ).length;
          return `Hilo 2 espera sin retener nada, así que no se forma el ciclo. El modelo probó las ${ordenes(transferenciasJuntas).length} órdenes: ${c} se atascan.`;
        },
      },
      { h: "a" },
      { h: "a" },
      { h: "a" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      {
        hacer: (m) => {
          m.salida.push(INTERBLOQUEO_REAL.dos, INTERBLOQUEO_REAL.seguro);
          return "De verdad, con 300.000 vueltas: de uno en uno se quedó parado; juntos, terminó. Cómo los toma la biblioteca no lo fija la norma; aquí, todos o ninguno.";
        },
      },
    ]),

  girar: () =>
    guion(girar(), CODIGO_GIRA, [
      { h: "a" },
      { h: "a" },
      { h: "a" },
      { h: "b" },
      { h: "a" },
      {
        h: "a",
        t: "Tres vueltas sin hacer nada. Un cerrojo tampoco sirve aquí: dice «uno a la vez», no «avísame cuando».",
      },
    ]),

  wait: () =>
    guion(colaLlena(), CODIGO_COLA, [
      {
        nota: "La cola tiene capacidad 1 y ya tiene el 5. El productor quiere poner el 6.",
      },
      { h: "a" },
      { h: "a" },
      {
        q: {
          pregunta: "`wait` duerme al productor. ¿Qué pasa con el cerrojo?",
          opciones: op([
            ["suelta", "Lo suelta, o nadie podría sacar"],
            ["guarda", "Lo guarda hasta despertar"],
          ]),
          respuesta: (m) => (m.cerrojos.get("m") ? "guarda" : "suelta"),
          pista:
            "Si durmiera con el cerrojo, el consumidor no podría entrar a hacerle sitio.",
          acierto: "Corre `wait`.",
        },
      },
      { h: "a" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      {
        h: "b",
        t: "El consumidor suelta antes de avisar: así el despertado no choca con un cerrojo tomado.",
      },
      { h: "b" },
      { h: "a" },
      {
        h: "a",
        t: "Hay sitio. Esta espera frena al productor: es la **contrapresión**.",
      },
      { h: "a" },
      { h: "a" },
      { h: "a" },
    ]),

  "con-if": () =>
    guion(dosConsumidores({ bucle: false }), CODIGO_COLA_IF, [
      { nota: "Dos consumidores, y este código usa un `if`." },
      { h: "a" },
      { h: "a" },
      { h: "a" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      {
        h: "b",
        t: "El productor pone el 7, suelta el cerrojo y despierta al consumidor 1.",
      },
      {
        nota: "Despertar no reserva el cerrojo. El consumidor 2, que pasaba por ahí, llega primero.",
      },
      { h: "c" },
      { h: "c" },
      { h: "c" },
      { h: "c" },
      { h: "c", t: "El consumidor 2 se lleva el 7." },
      {
        q: {
          pregunta: "El consumidor 1 recupera el cerrojo. Con `if`, ¿qué hace?",
          opciones: op([
            ["sigue", "Sigue sin mirar: la cola está vacía"],
            ["mira", "Vuelve a mirar y duerme"],
          ]),
          respuesta: (m) => (m.fallo?.id === "vacia" ? "sigue" : "mira"),
          pista: "Un `if` mira una vez. Ya miró antes de dormirse.",
          acierto: "Retoma el cerrojo.",
        },
      },
      { h: "a" },
      { h: "a" },
    ]),

  "con-bucle": () =>
    guion(dosConsumidores({ bucle: true }), CODIGO_COLA, [
      {
        nota: "El mismo orden, con `wait(lk, condicion)`, que equivale a `while (!condicion()) wait(lk);`.",
      },
      { h: "a" },
      { h: "a" },
      { h: "a" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      { h: "c" },
      { h: "c" },
      { h: "c" },
      { h: "c" },
      { h: "c" },
      { h: "a" },
      {
        h: "a",
        t: "Mira otra vez, ve la cola vacía y se dispone a dormir. **El aviso significa «quizá ya se cumple: mira otra vez».**",
      },
      { h: "a" },
      {
        nota: "Duerme hasta el próximo valor. La norma incluso permite que `wait` vuelva sin aviso, un **despertar espurio**: el bucle también lo absorbe.",
      },
    ]),

  "aviso-1": () =>
    guion(avisoTemprano(false), CODIGO_AVISO, [
      { h: "b" },
      { h: "b" },
      { h: "b" },
      {
        q: {
          pregunta:
            "El aviso sonó y nadie dormía. Llega el consumidor con la línea (1). ¿Qué pasa?",
          opciones: op([
            ["duerme", "Duerme para siempre"],
            ["sigue", "El aviso quedó guardado y sigue"],
          ]),
          respuesta: (m) => (m.fallo?.id === "dormidos" ? "duerme" : "sigue"),
          pista: "Una variable de condición no recuerda nada.",
          acierto: "Avisa, y llega el consumidor.",
        },
      },
      { h: "b" },
      { h: "a" },
      { h: "a" },
    ]),

  "aviso-2": () =>
    guion(avisoTemprano(true), CODIGO_AVISO, [
      { h: "b" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      { h: "a" },
      {
        h: "a",
        t: "Con la línea (2) mira el dato antes de dormirse, ve que hay trabajo y no duerme. **El dato es la verdad. El aviso es solo una pista.**",
      },
      { h: "a" },
      { h: "a" },
    ]),

  "sin-cerrojo": () =>
    guion(banderaSinCerrojo(), CODIGO_SIN_CERROJO, [
      { h: "a" },
      { h: "a" },
      {
        nota: "El consumidor miró y va a dormirse. Tiene el cerrojo, pero el productor no lo pide.",
      },
      { h: "b" },
      { h: "b" },
      {
        q: {
          pregunta:
            "`listo` ya es verdadero y el aviso ya pasó. El consumidor corre su `wait`. ¿Qué pasa?",
          opciones: op([
            ["duerme", "Duerme para siempre"],
            ["sigue", "Ve `listo` y sigue"],
          ]),
          respuesta: (m) => (m.fallo?.id === "dormidos" ? "duerme" : "sigue"),
          pista: "Ya miró. El siguiente paso de `wait` es dormirse.",
          acierto: "Corre `wait`.",
        },
      },
      { h: "a" },
    ]),

  "con-cerrojo": () =>
    guion(banderaConCerrojo(), CODIGO_CON_CERROJO, [
      { h: "a" },
      { h: "a" },
      {
        nota: "Ahora el productor necesita `m`, y el consumidor lo tiene entre mirar y dormir: no cabe en ese hueco.",
      },
      { h: "a" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      { h: "b" },
      { h: "a" },
      { h: "a" },
      { h: "a" },
      { h: "a" },
    ]),

  "cerrar-uno": () => {
    const m = cerrar(false);
    const dormir: Accion[] = ["a", "b", "c"].flatMap((h) => [
      { h },
      { h },
      { h },
    ]);
    return guion(m, CODIGO_CERRAR, [
      ...dormir,
      { h: "d" },
      { h: "d" },
      { h: "d" },
      {
        q: {
          pregunta: "Con `notify_one`, ¿cuántos terminan?",
          opciones: op([
            ["1", "1"],
            ["3", "3"],
          ]),
          respuesta: () => {
            const k = cerrar(false);
            for (const h of "aaabbbcccddddaaa")
              if (k.listos().includes(h)) k.paso(h);
            return String(
              k.hilos.filter((h) => h.id !== "d" && h.estado === "fin").length,
            );
          },
          pista:
            "Cada aviso despierta a uno. Un hilo dormido no ve cambiar ningún dato.",
          acierto: "Avisa a uno.",
        },
      },
      { h: "d" },
      { h: "a" },
      { h: "a" },
      { h: "a" },
    ]);
  },

  "cerrar-todos": () => {
    const m = cerrar(true);
    const dormir: Accion[] = ["a", "b", "c"].flatMap((h) => [
      { h },
      { h },
      { h },
    ]);
    const correr: Accion[] = ["a", "b", "c"].flatMap((h) => [
      { h },
      { h },
      { h },
    ]);
    return guion(m, CODIGO_CERRAR, [
      ...dormir,
      { h: "d" },
      { h: "d" },
      { h: "d" },
      {
        h: "d",
        t: "`notify_all` despierta a los tres. Cada uno vuelve a mirar.",
      },
      ...correr,
    ]);
  },

  parar: () =>
    guion(parar(), CODIGO_PARAR, [
      { h: "a" },
      { h: "a" },
      { h: "a" },
      {
        q: {
          pregunta:
            "Nadie puso un dato y `main` termina. ¿Qué devuelve `wait`?",
          opciones: op([
            ["false", "`false`: despertó porque pidieron parar"],
            ["true", "`true`"],
            ["nada", "No vuelve nunca"],
          ]),
          respuesta: (m) => (m.salida.includes(PARAR_REAL) ? "false" : "true"),
          pista: "Devuelve el valor de la condición, y la condición es `hay`.",
          acierto: "`main` pide parar.",
        },
      },
      { h: "b" },
      { h: "a" },
      { h: "a" },
      { h: "a" },
      {
        h: "a",
        t: "Parar es cooperativo: el hilo tuvo que mirar. Matarlo desde fuera dejaría cerrojos tomados.",
      },
    ]),
} satisfies Capitulos;

export type CapituloHilos = keyof typeof CAPITULOS_HILOS;

export const BANCOS = {
  contador: {
    nombre: "++cuenta, sin proteger",
    crear: () => contador(),
    codigo: CODIGO_CONTADOR,
  },
  cerrojo: {
    nombre: "con un cerrojo",
    crear: () => contadorConCerrojo(),
    codigo: CODIGO_CERROJO,
  },
  atomico: {
    nombre: "con std::atomic",
    crear: () => contadorAtomico(),
    codigo: CODIGO_ATOMICO,
  },
  transferir: {
    nombre: "dos cerrojos, de uno en uno",
    crear: transferencias,
    codigo: CODIGO_TRANSFIERE,
  },
  juntos: {
    nombre: "dos cerrojos, juntos",
    crear: transferenciasJuntas,
    codigo: CODIGO_TRANSFIERE_JUNTOS,
  },
  "cola-if": {
    nombre: "dos consumidores, con if",
    crear: () => dosConsumidores({ bucle: false }),
    codigo: CODIGO_COLA_IF,
  },
  "cola-while": {
    nombre: "dos consumidores, con condición",
    crear: () => dosConsumidores({ bucle: true }),
    codigo: CODIGO_COLA,
  },
} as const satisfies Record<
  string,
  { nombre: string; crear: () => Maquina; codigo: readonly string[] }
>;

export type IdBanco = keyof typeof BANCOS;

export function logrosDe(banco: IdBanco, m: Maquina) {
  const logros: string[] = [];
  const fin = m.terminado();
  if (banco === "contador" && fin) {
    if (m.valor("cuenta") === 42) logros.push("pierde");
    if (m.valor("cuenta") === 43) logros.push("salva");
  }
  if (banco === "cerrojo" && m.chocaron) logros.push("choca");
  if (banco === "transferir" && m.fallo?.id === "parados")
    logros.push("atasca");
  if (banco === "transferir" && fin) logros.push("esquiva");
  if (banco === "cola-if" && m.fallo?.id === "vacia") logros.push("vacia");
  if (
    banco === "cola-while" &&
    m.salida.length &&
    m.hilos.some((h) => h.estado === "duerme")
  )
    logros.push("nadie-rompe");
  return logros;
}
