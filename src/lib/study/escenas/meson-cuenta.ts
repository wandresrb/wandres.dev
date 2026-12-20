import { configurar, Proyecto } from "./meson-fases";

export const TOTAL = 300;
export const turnosTodo = () => TOTAL + 1;
export const turnosCambiado = (n: number) => (n > 0 ? n + 1 : 0);

export interface FuenteCabecera {
  fuente: string;
  incluye: boolean;
}

export const FUENTES: readonly FuenteCabecera[] = [
  { fuente: "main.cpp", incluye: true },
  { fuente: "red.cpp", incluye: true },
  { fuente: "disco.cpp", incluye: true },
  { fuente: "log.cpp", incluye: false },
  { fuente: "fecha.cpp", incluye: false },
  { fuente: "cifra.cpp", incluye: false },
];

export type Veredicto = "funciona" | "falla-al-ejecutar";

export class Cabecera {
  version = 1;
  private contra = new Map(FUENTES.map((f) => [f.fuente, 1]));

  editar() {
    this.version += 1;
  }

  recompilar(fuente: string) {
    this.contra.set(fuente, this.version);
  }

  viejos() {
    return FUENTES.filter(
      (f) => f.incluye && this.contra.get(f.fuente)! < this.version,
    ).map((f) => f.fuente);
  }

  enlaza() {
    return true;
  }

  veredicto(): Veredicto {
    return this.viejos().length ? "falla-al-ejecutar" : "funciona";
  }
}

export const INCLUYE: Readonly<Record<string, readonly string[]>> = {
  "main.cpp": ["saludo.hpp"],
  "saludo.cpp": ["saludo.hpp"],
};
const FUENTES_DUELO = Object.keys(INCLUYE);
const objetoDe = (f: string) => f.replace(".cpp", ".o");

export class Taller {
  private reloj = 1;
  private fechas = new Map<string, number>(
    ["main.cpp", "saludo.cpp", "saludo.hpp"].map((a) => [a, 1]),
  );
  banderas = "-O0";

  tic() {
    this.reloj += 1;
    return this.reloj;
  }

  tocar(a: string) {
    this.fechas.set(a, this.tic());
  }

  fecha(a: string) {
    return this.fechas.get(a) ?? 0;
  }

  lectura(fuente: string) {
    return [fuente, ...(INCLUYE[fuente] ?? [])];
  }
}

interface Hecho {
  fecha: number;
  banderas: string;
}

abstract class Sistema {
  protected hechos = new Map<string, Hecho>();
  rehechos: readonly string[] = [];
  constructor(protected readonly t: Taller) {}

  protected abstract pide(fuente: string): boolean;

  comando(fuente: string) {
    return `c++ -std=c++23 ${this.t.banderas} -c ${fuente}`;
  }

  construir(): string[] {
    const comandos: string[] = [];
    const rehechos: string[] = [];
    for (const f of FUENTES_DUELO) {
      if (!this.pide(f)) continue;
      comandos.push(this.comando(f));
      rehechos.push(f);
      this.hechos.set(f, { fecha: this.t.tic(), banderas: this.t.banderas });
    }
    this.rehechos = rehechos;
    if (comandos.length) comandos.push("c++ -o saludo");
    return comandos;
  }

  viejo(fuente: string) {
    const h = this.hechos.get(fuente);
    if (!h) return true;
    return (
      h.banderas !== this.t.banderas ||
      this.t.lectura(fuente).some((a) => this.t.fecha(a) > h.fecha)
    );
  }
}

export class Make extends Sistema {
  reglas: Record<string, readonly string[]> = {
    "main.cpp": ["main.cpp"],
    "saludo.cpp": ["saludo.cpp", "saludo.hpp"],
  };

  protected pide(fuente: string) {
    const h = this.hechos.get(fuente);
    if (!h) return true;
    return this.reglas[fuente]!.some((a) => this.t.fecha(a) > h.fecha);
  }

  listar(fuente: string, cabecera: string) {
    this.reglas[fuente] = [...this.reglas[fuente]!, cabecera];
  }

  linea(fuente: string) {
    const [f, ...resto] = this.reglas[fuente]!;
    return `${objetoDe(fuente)}: ${[f, ...resto].join(" ")}`;
  }
}

export class MesonNinja extends Sistema {
  protected pide(fuente: string) {
    return this.viejo(fuente);
  }
}

export function duelo() {
  const t = new Taller();
  const make = new Make(t);
  const meson = new MesonNinja(t);
  make.construir();
  meson.construir();
  make.rehechos = [];
  meson.rehechos = [];
  return { t, make, meson };
}

export interface FilaDuelo {
  objeto: string;
  viejo: boolean;
  rehecho: boolean;
}

export function filas(s: Make | MesonNinja) {
  return FUENTES_DUELO.map((f): FilaDuelo => ({
    objeto: objetoDe(f),
    viejo: s.viejo(f),
    rehecho: s.rehechos.includes(f),
  }));
}

export const PREGUNTAS = [
  "busca el compilador de C++",
  "compila y enlaza un programa diminuto",
  "busca Ninja",
  "escribe build.ninja",
] as const;

export const turnosConfigurar = PREGUNTAS.length;

export interface Ciclo {
  edicion: string;
  comandos: number;
  reconfiguro: boolean;
}

export function ciclos(): Ciclo[] {
  const p = new Proyecto();
  const d = configurar(p, "build");
  const salida: Ciclo[] = [{ edicion: "primera vez", ...datos(d.compilar()) }];
  for (const a of [
    "saludo.cpp",
    "saludo.hpp",
    "main.cpp",
    "saludo.cpp",
    "saludo.hpp",
  ]) {
    p.tocar(a);
    salida.push({ edicion: a, ...datos(d.compilar()) });
  }
  return salida;
}

const datos = (r: { comandos: readonly string[]; reconfiguro: boolean }) => ({
  comandos: r.comandos.length,
  reconfiguro: r.reconfiguro,
});

export function totales(hechos: readonly Ciclo[]) {
  const compilar = hechos.reduce((s, c) => s + c.comandos, 0);
  return {
    unaVez: turnosConfigurar + compilar,
    siempre: turnosConfigurar * hechos.length + compilar,
    compilar,
  };
}

export interface Predice {
  opciones: readonly { id: string; etiqueta: string }[];
  respuesta: string;
  pista: string;
}

interface Base {
  texto: string;
  codigo: readonly string[];
  lineas: readonly number[];
  predice?: Predice;
  salida?: readonly string[];
}

export interface Barras {
  rotulo: string;
  barras: readonly { etiqueta: string; turnos: number }[];
}

export type EstadoFila = "al-dia" | "viejo" | "rehecho";

export interface ColDuelo {
  titulo: string;
  reglas: readonly { texto: string; marca?: "falta" | "arreglada" }[];
  filas: readonly FilaDuelo[];
}

export type PasoCuenta = Base &
  (
    | {
        tipo: "rejilla";
        hechas: boolean;
        editadas: readonly number[];
        rehechas: readonly number[];
        barras?: Barras;
      }
    | {
        tipo: "cabecera";
        version: number;
        filas: readonly {
          fuente: string;
          incluye: boolean;
          estado: EstadoFila;
        }[];
      }
    | { tipo: "duelo"; editado?: string; columnas: readonly ColDuelo[] }
    | {
        tipo: "momentos";
        sondas: number;
        ciclos: readonly Ciclo[];
        barras?: Barras;
      }
  );

type PasoCabecera = Extract<PasoCuenta, { tipo: "cabecera" }>;

export type Capitulo = "trescientos" | "cabecera" | "make" | "momentos";

const rotulo = "Turnos del modelo";

function guionTrescientos(): PasoCuenta[] {
  const codigo = [
    "# recompilar todo",
    "para cada archivo en el proyecto:",
    "  compilar(archivo)",
    "enlazar()",
    "# solo lo cambiado",
    "para cada archivo cambiado:",
    "  compilar(archivo)",
    "enlazar()",
  ];
  const base = { tipo: "rejilla", codigo } as const;
  const diez = [12, 40, 77, 101, 136, 150, 188, 210, 255, 290];
  const barras = (n: number): Barras => ({
    rotulo,
    barras: [
      { etiqueta: "Recompilar todo", turnos: turnosTodo() },
      { etiqueta: "Solo lo cambiado", turnos: turnosCambiado(n) },
    ],
  });
  return [
    {
      ...base,
      texto: `Trescientos archivos .cpp y ninguno compilado. La primera vez no hay atajo: se compilan los trescientos y se enlazan. Son ${turnosTodo()} turnos.`,
      lineas: [1, 2, 3, 5, 6, 7],
      hechas: false,
      editadas: [],
      rehechas: [],
      barras: barras(TOTAL),
    },
    {
      ...base,
      texto: `Ya está. Aquí un turno es un comando del modelo, no un tiempo medido: trescientas compilaciones y un enlace.`,
      lineas: [],
      hechas: true,
      editadas: [],
      rehechas: [],
    },
    {
      ...base,
      texto:
        "Editas un solo archivo, el 137. Si recompilas solo lo que cambió, ¿cuántos turnos cuesta?",
      lineas: [5, 6, 7],
      hechas: true,
      editadas: [136],
      rehechas: [],
      predice: {
        opciones: ["1", "2", String(turnosTodo())].map((id) => ({
          id,
          etiqueta: `${id} ${id === "1" ? "turno" : "turnos"}`,
        })),
        respuesta: String(turnosCambiado(1)),
        pista: "Recompilas ese archivo. ¿Y el programa, después?",
      },
    },
    {
      ...base,
      texto: `${turnosCambiado(1)} turnos: el archivo 137 y el enlace. Recompilar todo seguiría costando ${turnosTodo()}.`,
      lineas: [5, 6, 7],
      hechas: true,
      editadas: [],
      rehechas: [136],
      barras: barras(1),
    },
    {
      ...base,
      texto: `Diez archivos editados: ${turnosCambiado(10)} turnos contra ${turnosTodo()}. Para recompilar solo lo cambiado hay que saber qué cambió desde la última vez, y esa cuenta no sale sola.`,
      lineas: [5, 6, 7],
      hechas: true,
      editadas: [],
      rehechas: diez,
      barras: barras(10),
    },
  ];
}

function guionCabecera(): PasoCuenta[] {
  const codigo = [
    "# util.hpp lo incluyen main, red y disco",
    "si util.hpp cambió:",
    "  para cada archivo que lo incluye:",
    "    compilar(archivo)",
    "enlazar()",
  ];
  const c = new Cabecera();
  const vista = (
    estados: Readonly<Record<string, EstadoFila>> = {},
  ): Omit<PasoCabecera, keyof Base> => ({
    tipo: "cabecera",
    version: c.version,
    filas: FUENTES.map((f) => ({
      ...f,
      estado:
        estados[f.fuente] ??
        (c.viejos().includes(f.fuente) ? "viejo" : "al-dia"),
    })),
  });
  const pasos: PasoCuenta[] = [
    {
      ...vista(),
      texto:
        "Seis fuentes, un objeto por cada una. Tres incluyen util.hpp: main.cpp, red.cpp y disco.cpp. Las otras tres no lo tocan.",
      codigo,
      lineas: [0],
    },
  ];
  c.editar();
  pasos.push(
    {
      ...vista(),
      texto:
        "Cambias el tamaño de una struct en util.hpp. Ningún .cpp se tocó. ¿Cuántos objetos quedaron hechos contra la cabecera vieja?",
      codigo,
      lineas: [1, 2, 3],
      predice: {
        opciones: ["1", "3", "6"].map((id) => ({
          id,
          etiqueta: id,
        })),
        respuesta: String(c.viejos().length),
        pista: "¿Quién incluye util.hpp?",
      },
    },
    {
      ...vista(),
      texto: `${c.viejos().length} objetos, los de quien la incluye. Los otros tres siguen bien.`,
      codigo,
      lineas: [1, 2],
    },
  );
  c.recompilar("main.cpp");
  c.recompilar("red.cpp");
  pasos.push({
    ...vista({ "main.cpp": "rehecho", "red.cpp": "rehecho" }),
    texto:
      "Recompilas main.cpp y red.cpp, y se te olvida disco.cpp. Enlazas y ejecutas. ¿Qué pasa?",
    codigo,
    lineas: [3, 4],
    predice: {
      opciones: [
        { id: "avisa", etiqueta: "El enlazador avisa del error" },
        { id: "falla", etiqueta: "Enlaza sin avisar y falla al ejecutar" },
        { id: "bien", etiqueta: "Todo funciona" },
      ],
      respuesta: !c.enlaza()
        ? "avisa"
        : c.veredicto() === "falla-al-ejecutar"
          ? "falla"
          : "bien",
      pista: "El enlazador une objetos. ¿Lee las cabeceras?",
    },
  });
  pasos.push({
    ...vista({ "main.cpp": "rehecho", "red.cpp": "rehecho" }),
    texto:
      "Enlaza sin una queja: el enlazador une objetos y no lee cabeceras. El programa falla al ejecutar, y el código fuente está bien.",
    codigo,
    lineas: [4],
    salida: ["enlazado sin errores", "al ejecutar: el programa falla"],
  });
  c.recompilar("disco.cpp");
  pasos.push({
    ...vista({
      "main.cpp": "rehecho",
      "red.cpp": "rehecho",
      "disco.cpp": "rehecho",
    }),
    texto:
      "Recompilas disco.cpp y el programa vuelve a ser coherente. Esa cuenta, qué objeto depende de qué archivo, se escribe una vez y debe llevarla una herramienta.",
    codigo,
    lineas: [2, 3],
  });
  return pasos;
}

const OPCIONES_OBJETOS: Predice["opciones"] = [
  { id: "ninguno", etiqueta: "Ninguno" },
  { id: "saludo", etiqueta: "Solo saludo.o" },
  { id: "ambos", etiqueta: "main.o y saludo.o" },
];

export function objetosRehechos(r: readonly string[]) {
  if (!r.length) return "ninguno";
  return r.length === FUENTES_DUELO.length ? "ambos" : "saludo";
}

function guionMake(): PasoCuenta[] {
  const { t, make, meson } = duelo();
  const reglasMake = (arreglada = false) => [
    {
      texto: make.linea("main.cpp"),
      ...(arreglada
        ? { marca: "arreglada" as const }
        : { marca: "falta" as const }),
    },
    { texto: make.linea("saludo.cpp") },
  ];
  const columnas = (arreglada = false): ColDuelo[] => [
    { titulo: "Make", reglas: reglasMake(arreglada), filas: filas(make) },
    {
      titulo: "Meson y Ninja",
      reglas: [{ texto: "cabeceras: las informa el compilador" }],
      filas: filas(meson),
    },
  ];
  const aviso = (cs: readonly string[], etiqueta: string) =>
    cs.length
      ? cs.map((c) => `${etiqueta}: ${c}`)
      : [`${etiqueta}: nada que hacer`];
  const codigo = (...extra: string[]) => [
    "# Makefile",
    "main.o: main.cpp",
    "saludo.o: saludo.cpp saludo.hpp",
    "",
    "# meson.build",
    "executable('saludo', ['main.cpp', 'saludo.cpp'])",
    ...(extra.length ? ["", ...extra] : []),
  ];
  const pasos: PasoCuenta[] = [
    {
      tipo: "duelo",
      texto:
        "main.cpp y saludo.cpp incluyen saludo.hpp. En el Makefile, la regla de main.o lista main.cpp y no la cabecera. Meson no tiene lista que escribir.",
      codigo: codigo(),
      lineas: [1, 2],
      columnas: columnas(),
    },
  ];

  t.tocar("saludo.hpp");
  const antes = columnas();
  const hMake = make.construir();
  const hMeson = meson.construir();
  pasos.push(
    {
      tipo: "duelo",
      editado: "saludo.hpp",
      texto: "Editas saludo.hpp y corres make. ¿Qué objetos recompila?",
      codigo: codigo("# editas saludo.hpp", "make"),
      lineas: [7, 8],
      columnas: antes,
      predice: {
        opciones: OPCIONES_OBJETOS,
        respuesta: objetosRehechos(make.rehechos),
        pista: "Mira qué lista la regla de cada objeto.",
      },
    },
    {
      tipo: "duelo",
      editado: "saludo.hpp",
      texto:
        "Make no se enteró de que main.o dependía de la cabecera: su objeto se queda hecho contra la vieja, y no hay un solo aviso. Meson recompiló los dos.",
      codigo: codigo("# editas saludo.hpp", "make", "ninja -C build"),
      lineas: [8, 9],
      columnas: columnas(),
      salida: [...aviso(hMake, "make"), ...aviso(hMeson, "ninja")],
    },
  );

  make.listar("main.cpp", "saludo.hpp");
  t.tocar("saludo.hpp");
  const hMake2 = make.construir();
  const hMeson2 = meson.construir();
  pasos.push({
    tipo: "duelo",
    editado: "saludo.hpp",
    texto:
      "Añades saludo.hpp a la regla de main.o y editas otra vez. Ahora Make acierta. Pero esa lista la mantienes tú, y se desordena con cada #include nuevo.",
    codigo: codigo("# main.o: main.cpp saludo.hpp", "make"),
    lineas: [1, 8],
    columnas: columnas(true),
    salida: [...aviso(hMake2, "make"), ...aviso(hMeson2, "ninja")],
  });

  t.banderas = "-O2";
  const previas = columnas(true);
  const fMake = make.construir();
  const fMeson = meson.construir();
  pasos.push(
    {
      tipo: "duelo",
      editado: "-O2",
      texto:
        "Pasas las banderas de -O0 a -O2 (en Meson, con meson configure) y vuelves a compilar. ¿Qué objetos recompila Make?",
      codigo: codigo("# -O0 pasa a -O2", "make"),
      lineas: [7, 8],
      columnas: previas,
      predice: {
        opciones: OPCIONES_OBJETOS,
        respuesta: objetosRehechos(make.rehechos),
        pista: "Las banderas no son un archivo con fecha.",
      },
    },
    {
      tipo: "duelo",
      editado: "-O2",
      texto:
        "Make no recompila nada: los objetos son viejos, pero ninguna fecha cambió. Ninja guarda el comando de cada objeto y vio que era otro.",
      codigo: codigo(
        "# -O0 pasa a -O2",
        "make",
        "meson configure build -Dcpp_args=-O2",
      ),
      lineas: [8, 9],
      columnas: columnas(true),
      salida: [...aviso(fMake, "make"), ...aviso(fMeson, "ninja")],
    },
  );
  return pasos;
}

function guionMomentos(): PasoCuenta[] {
  const hechos = ciclos();
  const codigo = [
    "meson setup build        # decide, una vez",
    "meson compile -C build   # obedece, cada vez",
  ];
  const base = { tipo: "momentos", codigo } as const;
  const barras = (n: number): Barras => {
    const t = totales(hechos.slice(0, n));
    return {
      rotulo,
      barras: [
        { etiqueta: "Configurar una vez", turnos: t.unaVez },
        { etiqueta: "Preguntar en cada compilación", turnos: t.siempre },
      ],
    };
  };
  return [
    {
      ...base,
      texto: `meson setup hace sus preguntas una vez: ${turnosConfigurar} en este modelo. Es la fase que decide.`,
      lineas: [0],
      sondas: PREGUNTAS.length,
      ciclos: [],
    },
    {
      ...base,
      texto: `meson compile obedece lo ya decidido: la primera vez corre ${hechos[0]!.comandos} comandos y no pregunta nada.`,
      lineas: [1],
      sondas: PREGUNTAS.length,
      ciclos: hechos.slice(0, 1),
    },
    {
      ...base,
      texto:
        "Editas saludo.cpp y vuelves a compilar. ¿Cuántas veces más hace Meson sus preguntas?",
      lineas: [1],
      sondas: PREGUNTAS.length,
      ciclos: hechos.slice(0, 1),
      predice: {
        opciones: [
          { id: "ninguna", etiqueta: "Ninguna" },
          { id: "una", etiqueta: "Una vez más" },
        ],
        respuesta: hechos[1]!.reconfiguro ? "una" : "ninguna",
        pista: "¿Qué cambiaste: una fuente, o la descripción del proyecto?",
      },
    },
    {
      ...base,
      texto: `Ninguna: corren ${hechos[1]!.comandos} comandos y nada más. Lo decidido se queda guardado en build/.`,
      lineas: [1],
      sondas: PREGUNTAS.length,
      ciclos: hechos.slice(0, 2),
    },
    {
      ...base,
      texto: `${hechos.length} compilaciones. Decidir una vez cuesta ${totales(hechos).unaVez} turnos; volver a preguntar en cada una costaría ${totales(hechos).siempre}. Obedecer es barato y se repite; decidir no, y por eso son dos fases. Autotools, CMake y Meson comparten este corte.`,
      lineas: [0, 1],
      sondas: PREGUNTAS.length,
      ciclos: hechos,
      barras: barras(hechos.length),
    },
  ];
}

export function guion(capitulo: Capitulo): PasoCuenta[] {
  switch (capitulo) {
    case "trescientos":
      return guionTrescientos();
    case "cabecera":
      return guionCabecera();
    case "make":
      return guionMake();
    case "momentos":
      return guionMomentos();
  }
}
