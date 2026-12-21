import {
  Grabador,
  responderPorSalida,
  type Caja,
  type FotoMemoria,
  type Marco,
  type PasoTraza,
} from "./cpp-traza";

export type FotoCorrutina = FotoMemoria;
export type PasoCorrutina = PasoTraza<FotoCorrutina>;

interface MarcoC {
  id: string;
  nombre: string;
  campos: { nombre: string; valor: string; hacia?: string }[];
  punto: string;
  terminado: boolean;
  vivo: boolean;
  cuerpo?: Generator<void, void, void>;
  alMorir?: () => void;
}

const FALLOS = {
  liberado: {
    id: "liberado",
    titulo: "El mango apunta a un marco ya liberado",
    norma: "[coroutine.handle.observers]",
  },
  colgante: {
    id: "colgante",
    titulo: "La referencia del marco apunta a un objeto muerto",
    norma: "[basic.life]",
  },
  fuga: {
    id: "fuga",
    titulo: "Nadie llamó a destroy: el marco se perdió",
    norma: "[coroutine.handle.resumption]",
  },
};

export class Sala {
  pila: { id: string; funcion: string; cajas: Caja[] }[] = [];
  marcos: MarcoC[] = [];
  salida: string[] = [];
  fallo: FotoMemoria["fallo"];
  private foco: string | undefined;
  private reloj = 0;
  private creados = 0;
  mangos = new Map<string, string>();
  refs = new Map<string, string>();

  entrar(funcion: string) {
    this.pila.push({ id: `p${this.creados++}`, funcion, cajas: [] });
  }

  salir() {
    this.pila.pop();
  }

  local(nombre: string, tipo: string, valor: string) {
    const id = `l-${nombre}`;
    this.pila.at(-1)!.cajas.push({ id, nombre, tipo, valor, estado: "vivo" });
    this.foco = id;
    return id;
  }

  matar(id: string) {
    for (const m of this.pila)
      for (const c of m.cajas) if (c.id === id) c.estado = "destruido";
    this.foco = id;
  }

  quitarLocal(nombre: string) {
    const c = this.pila.at(-1)!.cajas;
    const k = c.findIndex((x) => x.nombre === nombre);
    if (k >= 0) c.splice(k, 1);
  }

  crearMarco(nombre: string, campos: MarcoC["campos"]) {
    const m: MarcoC = {
      id: `marco-${this.creados++}`,
      nombre,
      campos,
      punto: "inicio",
      terminado: false,
      vivo: true,
    };
    this.marcos.push(m);
    this.foco = m.id;
    return m;
  }

  poner(m: MarcoC, nombre: string, valor: string) {
    const c = m.campos.find((x) => x.nombre === nombre);
    if (c) c.valor = valor;
    else m.campos.push({ nombre, valor });
    this.foco = `${m.id}-${nombre}`;
  }

  quitar(m: MarcoC, nombre: string) {
    m.campos = m.campos.filter((c) => c.nombre !== nombre);
  }

  imprime(l: string) {
    this.salida.push(l);
  }

  retomar(m: MarcoC) {
    if (!m.vivo) {
      this.fallo = FALLOS.liberado;
      return;
    }
    this.entrar(`${m.nombre}, retomada`);
    m.cuerpo!.next();
    this.salir();
  }

  destruir(m: MarcoC) {
    m.alMorir?.();
    m.vivo = false;
    this.foco = m.id;
  }

  caer(id: keyof typeof FALLOS) {
    this.fallo = FALLOS[id];
  }

  foto = (): FotoMemoria => {
    this.reloj += 1;
    const pila: Marco[] = this.pila.map((p) => ({
      id: p.id,
      funcion: p.funcion,
      cajas: p.cajas.map((c) => ({ ...c, foco: c.id === this.foco })),
    }));
    const vivo = (hacia: string) =>
      this.marcos.find((m) => m.id === hacia)?.vivo ?? false;
    const muerto = (id: string) =>
      this.pila.some((p) =>
        p.cajas.some((c) => c.id === id && c.estado === "destruido"),
      );
    const cajasDe = (m: MarcoC): Caja[] =>
      m.campos.map((c) => ({
        id: `${m.id}-${c.nombre}`,
        nombre: c.nombre,
        valor: c.valor,
        estado: m.vivo ? "vivo" : "liberado",
        foco: this.foco === `${m.id}-${c.nombre}`,
      }));
    return {
      estaticos: [],
      pila,
      monton: this.marcos.map((m) => ({
        id: m.id,
        etiqueta: `marco de ${m.nombre}`,
        bytes: 0,
        cajas: [
          ...cajasDe(m),
          {
            id: `${m.id}-punto`,
            nombre: "punto",
            valor: m.punto,
            estado: m.vivo ? ("vivo" as const) : ("liberado" as const),
          },
        ],
        ...(!m.vivo && { liberado: true }),
        foco: this.foco === m.id,
      })),
      punteros: [
        ...[...this.mangos].map(([desde, hacia]) => ({
          id: `m-${desde}`,
          desde,
          hacia,
          colgante: !vivo(hacia),
        })),
        ...[...this.refs].map(([desde, hacia]) => ({
          id: `r-${desde}`,
          desde,
          hacia,
          colgante: muerto(hacia),
        })),
      ],
      salida: [...this.salida],
      ...(this.fallo && { fallo: this.fallo }),
      intervalos: { reloj: this.reloj },
    };
  };
}

type G = Grabador<FotoCorrutina>;

const CODIGO_NORMAL = [
  "int siguiente_linea() {",
  "    int i = 0;",
  "    ++i;",
  "    return i;",
  "}",
  "int main() {",
  "    siguiente_linea();",
  "    siguiente_linea();",
  "}",
];

function pasosNormal(): PasoCorrutina[] {
  const s = new Sala();
  const g = new Grabador<FotoCorrutina>(s.foto);
  const vuelta = (n: number) => {
    g.paso(
      6,
      () => {
        s.entrar("siguiente_linea");
      },
      n === 1
        ? "Una llamada pone sus locales en la pila."
        : "Otra llamada, y su `i` empieza de cero.",
    );
    g.paso(1, () => void s.local("i", "int", "0"));
    g.paso(
      2,
      () => {
        const c = s.pila.at(-1)!.cajas[0]!;
        c.valor = "1";
      },
      "`i` vale 1.",
    );
  };
  s.entrar("main");
  vuelta(1);
  g.pregunta(3, {
    pregunta: "`return`. ¿Qué queda de `i`?",
    opciones: [
      { id: "nada", texto: "Nada: ese trozo de pila se reutiliza" },
      { id: "guarda", texto: "Sigue ahí para la próxima llamada" },
    ],
    respuesta: () => (s.pila.length === 1 ? "nada" : "guarda"),
    pista: "La pila, como su nombre dice, solo crece y decrece por arriba.",
    acierto: "`return`.",
  });
  g.paso(3, () => s.salir());
  vuelta(2);
  g.paso(
    3,
    () => s.salir(),
    "Una función tiene una sola salida, y no recuerda nada.",
  );
  for (const p of g.pasos) p.codigo = CODIGO_NORMAL;
  return g.pasos;
}

export const CODIGO_HASTA = [
  "Generador<int> hasta(int n) {",
  '    std::puts("empieza");',
  "    for (int i = 0; i < n; ++i) {",
  '        std::printf("antes de ceder %d\\n", i);',
  "        co_yield i;",
  '        std::printf("despues de ceder %d\\n", i);',
  "    }",
  '    std::puts("termina");',
  "}",
  "int main() {",
  "    auto g = hasta(2);",
  '    std::puts("creado");',
  '    while (g.siguiente()) std::printf("recibi %d\\n", g.actual());',
  "}",
];

const L = {
  empieza: 1,
  antes: 3,
  cede: 4,
  despues: 5,
  termina: 7,
  llamada: 10,
  creado: 11,
  bucle: 12,
};

function* cuerpoHasta(
  s: Sala,
  m: MarcoC,
  g: G,
  n: number,
): Generator<void, void, void> {
  g.paso(L.empieza, () => s.imprime("empieza"));
  for (let i = 0; i < n; i++) {
    s.poner(m, "i", String(i));
    g.paso(L.antes, () => s.imprime(`antes de ceder ${i}`));
    g.paso(
      L.cede,
      () => {
        s.poner(m, "promesa", String(i));
        m.punto = "co_yield";
      },
      `\`co_yield\` guarda ${i} en la promesa y se detiene. Las locales siguen en el marco.`,
    );
    yield;
    g.paso(
      L.despues,
      () => s.imprime(`despues de ceder ${i}`),
      `Sigue en la línea siguiente. \`i\` sigue valiendo ${i}: estaba en el marco.`,
    );
  }
  s.quitar(m, "i");
  g.paso(L.termina, () => s.imprime("termina"));
  g.paso(
    8,
    () => {
      s.quitar(m, "n");
      m.punto = "final_suspend";
      m.terminado = true;
    },
    "Cae al final, como `co_return;`. Destruye las locales, y `final_suspend` la detiene una última vez.",
  );
}

export interface OpcionesGen {
  arranca?: boolean;
}

export class Programa {
  s = new Sala();
  g = new Grabador<FotoCorrutina>(this.s.foto);
  m: MarcoC;
  destruido = false;
  recibidos = 0;

  constructor(n: number, o: OpcionesGen = {}) {
    this.s.entrar("main");
    const s = this.s;
    s.entrar("hasta");
    this.g.paso(
      L.llamada,
      () => {},
      "Llamar a la corrutina entra en su función, como cualquier llamada.",
    );
    this.m = s.crearMarco("hasta", [{ nombre: "n", valor: String(n) }]);
    this.m.cuerpo = cuerpoHasta(s, this.m, this.g, n);
    this.g.paso(
      L.llamada,
      () => s.poner(this.m, "promesa", "0"),
      "Reserva el **marco** en el montón, copia `n` y construye la promesa.",
    );
    if (o.arranca) {
      this.g.paso(
        L.llamada,
        () => {},
        "`initial_suspend` dice `suspend_never`: el cuerpo corre ya, antes de volver a `main`.",
      );
      this.m.cuerpo.next();
    }
    this.g.paso(
      L.llamada,
      () => {
        s.salir();
        const id = s.local("g", "Generador", "mango");
        s.mangos.set(id, this.m.id);
      },
      o.arranca
        ? "`hasta` devuelve el `Generador` detenida en su primer `co_yield`."
        : "`get_return_object` hace el `Generador`, e `initial_suspend` dice que espere. Volvió sin correr el cuerpo.",
    );
  }

  crear() {
    this.g.paso(L.creado, () => this.s.imprime("creado"));
  }

  siguiente() {
    const { s, m } = this;
    if (!m.vivo) {
      s.fallo = FALLOS.liberado;
      this.g.paso(
        L.bucle,
        () => {},
        "Retomar un marco destruido es comportamiento indefinido.",
      );
      return false;
    }
    if (m.terminado) {
      this.g.paso(
        L.bucle,
        () => {},
        "`done()` ya es verdadero: el bucle termina.",
      );
      return false;
    }
    s.entrar("hasta, retomada");
    this.g.paso(
      L.bucle,
      () => {},
      "`siguiente` llama a `resume`. El marco no se mueve: el cuerpo corre desde el punto guardado, con un trozo nuevo de pila.",
    );
    m.cuerpo!.next();
    s.salir();
    if (m.terminado) {
      this.g.paso(
        L.bucle,
        () => {},
        "Vuelve a `main`, y `done()` da verdadero.",
      );
      return false;
    }
    return true;
  }

  recibe() {
    this.recibidos += 1;
    const v = this.m.campos.find((c) => c.nombre === "promesa")!.valor;
    this.g.paso(
      L.bucle,
      () => this.s.imprime(`recibi ${v}`),
      `\`main\` lee ${v} de la promesa.`,
    );
  }

  destruir() {
    this.destruido = true;
    this.g.paso(
      13,
      () => {
        this.s.destruir(this.m);
      },
      "El destructor del `Generador` llama a `destroy`: libera el marco.",
    );
  }
}

const op2 = (a: string, b: string) => [
  { id: a, texto: `\`${a.replaceAll("|", "`, `")}\`` },
  { id: b, texto: `\`${b.replaceAll("|", "`, `")}\`` },
];

function pasosTraza(): PasoCorrutina[] {
  const p = new Programa(2);
  p.g.pregunta(L.creado, {
    pregunta: "`hasta(2)` volvió. ¿Qué se imprime primero?",
    opciones: op2("empieza", "creado"),
    pista: "`initial_suspend` dijo que esperara. El cuerpo no corrió.",
    acierto: "Sigue `main`.",
  });
  p.crear();
  let vuelta = 0;
  p.g.pregunta(L.bucle, {
    pregunta:
      "Primer `siguiente`. ¿Qué imprime la corrutina antes de detenerse?",
    opciones: op2(
      "empieza|antes de ceder 0",
      "empieza|antes de ceder 0|despues de ceder 0",
    ),
    pista: "Corre solo hasta el primer `co_yield`.",
    acierto: "Corre.",
  });
  while (p.siguiente()) {
    p.recibe();
    vuelta += 1;
    if (vuelta === 1)
      p.g.pregunta(L.bucle, {
        pregunta: "Segundo `siguiente`. ¿Por dónde sigue?",
        opciones: op2("despues de ceder 0", "empieza"),
        pista: "Un `resume` continúa después del `co_yield`, no desde arriba.",
        acierto: "Corre.",
      });
  }
  p.destruir();
  for (const x of p.g.pasos) x.codigo = CODIGO_HASTA;
  return responderPorSalida(p.g.pasos);
}

export function salidaDe(n: number, o: OpcionesGen = {}) {
  const p = new Programa(n, o);
  p.crear();
  while (p.siguiente()) p.recibe();
  return p.s.salida;
}

function pasosArranca(): PasoCorrutina[] {
  const p = new Programa(2, { arranca: true });
  const k = p.g.pasos.length;
  p.g.pregunta(L.creado, {
    pregunta:
      "`hasta` ya guardó el 0 en la promesa. El bucle llama a `siguiente` antes de leer. ¿Qué pasa con el 0?",
    opciones: [
      { id: "pierde", texto: "Se pierde: nadie lo lee" },
      { id: "recibe", texto: "`main` lo recibe" },
    ],
    pista: "`siguiente` retoma primero, y eso escribe el 1 encima.",
    acierto: "Sigue.",
  });
  p.crear();
  while (p.siguiente()) p.recibe();
  p.g.paso(
    L.bucle,
    () => {},
    "`recibi 0` no salió. Con `suspend_never`, el `siguiente` del bucle se saltó el primer valor.",
  );
  p.g.pasos[k]!.predice!.respuesta = p.s.salida.includes("recibi 0")
    ? "recibe"
    : "pierde";
  for (const x of p.g.pasos) x.codigo = CODIGO_HASTA;
  return p.g.pasos;
}

function pasosFinal(): PasoCorrutina[] {
  const s = new Sala();
  const g = new Grabador<FotoCorrutina>(s.foto);
  const codigo = [
    "std::suspend_never final_suspend() noexcept;",
    "Tarea t() { co_return; }",
    "int main() {",
    "    auto x = t();",
    "    x.mango.resume();",
    '    std::printf("done %d\\n", x.mango.done());',
    "}",
  ];
  s.entrar("main");
  const m = s.crearMarco("t", []);
  const id = s.local("x", "Tarea", "mango");
  s.mangos.set(id, m.id);
  g.paso(
    3,
    () => {},
    "`final_suspend` dirá `suspend_never`: no se detiene al final.",
  );
  g.pregunta(4, {
    pregunta: "La corrutina termina sin detenerse. ¿Qué pasa con el marco?",
    opciones: [
      { id: "solo", texto: "Se destruye solo" },
      { id: "queda", texto: "Queda para que `done()` funcione" },
    ],
    respuesta: () => (m.vivo ? "queda" : "solo"),
    pista: "Si no se detiene una última vez, nadie podría preguntarle nada.",
    acierto: "Corre `resume`.",
  });
  g.paso(4, () => s.destruir(m));
  g.paso(
    5,
    () => s.caer("liberado"),
    "`done()` lee memoria liberada. AddressSanitizer lo confirma: `heap-use-after-free`.",
  );
  for (const p of g.pasos) p.codigo = codigo;
  return g.pasos;
}

export const CODIGO_DUENO = [
  "struct Ruidoso {",
  "    const char* n;",
  '    ~Ruidoso() { std::printf("adios %s\\n", n); }',
  "};",
  "Generador<int> con_local() {",
  '    Ruidoso r{"local"};',
  "    co_yield 1;",
  "    co_yield 2;",
  "}",
  "{",
  "    auto h = con_local();",
  "    h.siguiente();",
  '    std::printf("uno %d\\n", h.actual());',
  "}   // aquí se destruye h, y con él el marco",
];

function programaLocal(s: Sala, g: G) {
  s.entrar("main");
  const m = s.crearMarco("con_local", []);
  const id = s.local("h", "Generador", "mango");
  s.mangos.set(id, m.id);
  m.alMorir = () => {
    if (m.campos.some((c) => c.nombre === "r")) s.imprime("adios local");
  };
  m.cuerpo = (function* (): Generator<void, void, void> {
    g.paso(5, () => s.poner(m, "r", "local"), "`r` nace en el marco.");
    g.paso(6, () => {
      s.poner(m, "promesa", "1");
      m.punto = "primer co_yield";
    });
    yield;
  })();
  g.paso(10, () => {}, "`h` es el dueño del marco.");
  s.entrar("con_local, retomada");
  m.cuerpo.next();
  s.salir();
  g.paso(12, () => s.imprime("uno 1"));
  return { m, id };
}

function pasosDueno(): PasoCorrutina[] {
  const s = new Sala();
  const g = new Grabador<FotoCorrutina>(s.foto);
  const { m } = programaLocal(s, g);
  g.pregunta(13, {
    pregunta:
      "La corrutina sigue detenida en su primer `co_yield`, y `h` muere. ¿Se destruye `r`?",
    opciones: [
      { id: "adios local", texto: "Sí: imprime `adios local`" },
      { id: "nada", texto: "No, porque nunca llegó al final" },
    ],
    respuesta: () =>
      s.salida.includes("adios local") ? "adios local" : "nada",
    pista: "`destroy` corre los destructores de lo que siga vivo en el marco.",
    acierto: "Sale del bloque.",
  });
  g.paso(
    13,
    () => s.destruir(m),
    "`destroy` corre los destructores y libera el marco. Cortar con `break` no pierde nada.",
  );
  for (const p of g.pasos) p.codigo = CODIGO_DUENO;
  return g.pasos;
}

function pasosFuga(): PasoCorrutina[] {
  const s = new Sala();
  const g = new Grabador<FotoCorrutina>(s.foto);
  const { id } = programaLocal(s, g);
  const codigo = CODIGO_DUENO.map((l, k) =>
    k === 13 ? "}   // un Generador sin destructor" : l,
  );
  g.pregunta(13, {
    pregunta:
      "Quitaste el destructor: «el mango es un puntero y se destruye solo». ¿Qué pasa con el marco?",
    opciones: [
      { id: "queda", texto: "Se queda en el montón, y `r` nunca muere" },
      { id: "libre", texto: "Se libera al morir el mango" },
    ],
    respuesta: () => (s.marcos[0]!.vivo ? "queda" : "libre"),
    pista: "El mango es un puntero sin dueño: destruirlo no libera nada.",
    acierto: "Sale del bloque.",
  });
  g.paso(
    13,
    () => {
      s.mangos.delete(id);
      s.quitarLocal("h");
      s.caer("fuga");
    },
    "Nadie puede llamar a `destroy`. Por eso el `Generador` es el dueño, y se mueve pero no se copia: dos dueños llamarían dos veces a `destroy`.",
  );
  for (const p of g.pasos) p.codigo = codigo;
  return g.pasos;
}

function pasosParametro(porValor: boolean): PasoCorrutina[] {
  const s = new Sala();
  const g = new Grabador<FotoCorrutina>(s.foto);
  const firma = porValor ? "std::string s" : "const std::string& s";
  const codigo = [
    `Generador<char> letras(${firma}) {`,
    "    for (char c : s) co_yield c;",
    "}",
    'auto g = letras("un texto bastante largo para el montón");',
    "g.siguiente();",
  ];
  s.entrar("main");
  const temporal = s.local("temporal", "std::string", '"un texto…"');
  const m = s.crearMarco("letras", []);
  g.paso(
    3,
    () => {
      if (porValor) s.poner(m, "s", '"un texto…"');
      else {
        s.poner(m, "s", "referencia");
        s.refs.set(`${m.id}-s`, temporal);
      }
    },
    porValor
      ? "El parámetro por valor se copia al marco."
      : "El marco copia la **referencia**. El objeto sigue en la pila de `main`.",
  );
  m.cuerpo = (function* (): Generator<void, void, void> {
    if (!porValor) s.caer("colgante");
    yield;
  })();
  const gid = s.local("g", "Generador", "mango");
  s.mangos.set(gid, m.id);
  g.pregunta(3, {
    pregunta:
      "Termina esa línea, y el temporal se destruye en el punto y coma. ¿Qué le pasa a `s` en el marco?",
    opciones: [
      { id: "cuelga", texto: "Queda colgando" },
      { id: "sigue", texto: "Sigue siendo válida" },
    ],
    respuesta: () => (s.refs.size ? "cuelga" : "sigue"),
    pista: "Una referencia no alarga la vida de nada. ¿Dónde vive el texto?",
    acierto: "Termina la línea.",
  });
  g.paso(
    3,
    () => s.matar(temporal),
    "El temporal muere. En una función normal habría bastado: la llamada ya habría terminado.",
  );
  g.paso(
    4,
    () => {
      s.entrar("letras, retomada");
      m.cuerpo!.next();
      s.salir();
      if (porValor) s.poner(m, "c", "'u'");
    },
    porValor
      ? "Lee su copia. Los parámetros de una corrutina que se detiene van por valor."
      : "El cuerpo empieza ahora, y lee un `std::string` ya destruido. AddressSanitizer: `stack-use-after-scope`.",
  );
  for (const p of g.pasos) p.codigo = codigo;
  return g.pasos;
}

const CODIGO_A_MANO = [
  "class Lineas {",
  "public:",
  "    explicit Lineas(std::istream& in) : in_(in) {}",
  "    bool siguiente() { return static_cast<bool>(std::getline(in_, linea_)); }",
  "    const std::string& actual() const { return linea_; }",
  "private:",
  "    std::istream& in_;",
  "    std::string linea_;",
  "};",
  "Lineas l(archivo);",
  "l.siguiente();",
  "l.siguiente();",
];

function pasosAMano(): PasoCorrutina[] {
  const archivo = ["hola", "mundo"];
  const s = new Sala();
  const g = new Grabador<FotoCorrutina>(s.foto);
  s.entrar("main");
  const leida = { n: 0 };
  const campo = () => s.pila[0]!.cajas.find((c) => c.nombre === "l.linea_")!;
  const siguiente = (linea: number) => {
    g.paso(
      linea,
      () => s.entrar("Lineas::siguiente"),
      "`siguiente` entra en la pila.",
    );
    g.paso(
      3,
      () => {
        campo().valor = `"${archivo[leida.n]}"`;
        leida.n += 1;
      },
      "`getline` deja la línea en el campo `linea_`, no en una local.",
    );
  };
  g.paso(
    9,
    () => {
      s.local("l.in_", "std::istream&", "archivo");
      s.local("l.linea_", "std::string", '""');
    },
    "Lo que la función recordaba en locales ahora son campos, y `l` vive en `main`.",
  );
  siguiente(10);
  g.pregunta(3, {
    pregunta: "`siguiente` termina. ¿Qué queda de `linea_`?",
    opciones: [
      { id: "sigue", texto: "Sigue ahí: es un campo de `l`" },
      { id: "nada", texto: "Nada: se fue con la pila" },
    ],
    respuesta: () => (campo().valor === '""' ? "nada" : "sigue"),
    pista: "Se quita de la pila lo de `siguiente`. ¿Dónde vive `l`?",
    acierto: "Vuelve a `main`.",
  });
  g.paso(10, () => s.salir());
  siguiente(11);
  g.paso(
    11,
    () => s.salir(),
    "Con dos bucles anidados y un `if`, cada local pasaría a ser un campo, y la posición en el código, un `switch` sobre un número: una máquina de estados escrita a mano.",
  );
  for (const p of g.pasos) p.codigo = CODIGO_A_MANO;
  return g.pasos;
}

export const CAPITULOS_CORRUTINA = {
  normal: pasosNormal,
  "a-mano": pasosAMano,
  traza: pasosTraza,
  arranca: pasosArranca,
  final: pasosFinal,
  dueno: pasosDueno,
  fuga: pasosFuga,
  parametro: () => pasosParametro(false),
  "por-valor": () => pasosParametro(true),
};

export type CapituloCorrutina = keyof typeof CAPITULOS_CORRUTINA;

export function logrosGenerador(p: Programa) {
  const l: string[] = [];
  if (p.recibidos === 2) l.push("dos");
  if (p.destruido && !p.m.terminado) l.push("mitad");
  if (p.m.terminado) l.push("final");
  return l;
}
