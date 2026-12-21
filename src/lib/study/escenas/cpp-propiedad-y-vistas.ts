import type { Cosa } from "./cpp-maquina";
import { MemoriaRecursos } from "./cpp-recursos";
import {
  Grabador,
  type FotoMemoria,
  type PasoTraza,
  type Pregunta,
} from "./cpp-traza";

export type PasoMemoria = PasoTraza<FotoMemoria>;

const pregunta = (
  texto: string,
  opciones: Record<string, string>,
  pista: string,
): Pregunta => ({
  pregunta: texto,
  opciones: Object.entries(opciones).map(([id, t]) => ({ id, texto: t })),
  pista,
});

export const TAMANOS = { unique: 8, shared: 16, vista: 16 };

interface Control {
  fuertes: number;
  debiles: number;
  objeto: string;
  bloques: string[];
  celdas?: { fuertes: string; debiles: string };
}

export class MemoriaPropiedad extends MemoriaRecursos {
  private duenos = new Map<string, Control>();
  private debiles = new Set<string>();

  constructor() {
    super("main", ["nace", "muere"]);
  }

  private pintar(c: Control) {
    if (!c.celdas) return;
    this.cosas.get(c.celdas.fuertes)!.valor = String(c.fuertes);
    this.cosas.get(c.celdas.debiles)!.valor = String(c.debiles);
  }

  private bloqueNuevo(etiqueta: string, bytes: number) {
    const id = this.id("b");
    this.bloques.set(id, { id, etiqueta, bytes, ranuras: [], liberado: false });
    return id;
  }
  private celda(
    bloque: string,
    nombre: string,
    tipo: string,
    valor: string,
    traza = false,
  ) {
    const c = this.crear({
      nombre,
      tipo,
      valor,
      estado: "vivo",
      sitio: bloque,
      traza,
    });
    this.bloques.get(bloque)!.ranuras.push(c.id);
    return c;
  }
  private variable(
    nombre: string,
    tipo: string,
    valor: string,
    hacia?: string,
  ) {
    return this.crear({
      nombre,
      tipo,
      valor,
      estado: "vivo",
      sitio: this.marco().id,
      hacia,
    });
  }

  unico(nombre: string, tipo: string, valor: string) {
    this.empezar();
    const b = this.bloqueNuevo(tipo, 16);
    const o = this.celda(b, `*${nombre}`, tipo, valor, true);
    const v = this.variable(nombre, `unique_ptr<${tipo}>`, "dueño", b);
    this.duenos.set(v.id, {
      fuertes: 1,
      debiles: 0,
      objeto: o.id,
      bloques: [b],
    });
    this.foco = b;
    return `\`make_unique\` reserva y construye. \`${nombre}\` es el único dueño.`;
  }

  transferir(destino: string, origen: string, tipo: string) {
    this.empezar();
    const o = this.de(origen);
    const ctl = this.duenos.get(o.id)!;
    const d = this.variable(destino, tipo, "dueño", o.hacia);
    this.duenos.delete(o.id);
    this.duenos.set(d.id, ctl);
    o.hacia = undefined;
    o.valor = "nullptr";
    return `\`${destino}\` es ahora el dueño, y \`${origen}\` queda nulo: la norma lo promete.`;
  }

  compartido(
    nombre: string,
    tipo: string,
    valor: string,
    campos: readonly string[] = [],
  ) {
    this.empezar();
    const b = this.bloqueNuevo("make_shared", 48);
    const o = this.celda(b, "objeto", tipo, valor, true);
    for (const c of campos) this.celda(b, c, "shared_ptr", "nullptr");
    const f = this.celda(b, "dueños", "control", "1");
    const d = this.celda(b, "débiles", "control", "0");
    const v = this.variable(nombre, `shared_ptr<${tipo}>`, "dueño", b);
    this.duenos.set(v.id, {
      fuertes: 1,
      debiles: 0,
      objeto: o.id,
      bloques: [b],
      celdas: { fuertes: f.id, debiles: d.id },
    });
    this.foco = b;
    return "`make_shared` reserva objeto y bloque de control juntos: una sola reserva.";
  }

  crudo(nombre: string, tipo: string, valor: string) {
    this.empezar();
    const b = this.bloqueNuevo(tipo, 16);
    this.celda(b, "objeto", tipo, valor, true);
    this.variable(nombre, `${tipo}*`, "dirección", b);
    this.foco = b;
    return "`new` crea el objeto. `crudo` guarda su dirección y nada más.";
  }
  dueñoDe(nombre: string, crudo: string, tipo: string) {
    this.empezar();
    const hacia = this.de(crudo).hacia!;
    const objeto = this.bloques.get(hacia)!.ranuras[0]!;
    const b = this.bloqueNuevo(`control de ${nombre}`, 24);
    const f = this.celda(b, "dueños", "control", "1");
    const d = this.celda(b, "débiles", "control", "0");
    const v = this.variable(nombre, `shared_ptr<${tipo}>`, "dueño", hacia);
    this.duenos.set(v.id, {
      fuertes: 1,
      debiles: 0,
      objeto,
      bloques: [b, hacia],
      celdas: { fuertes: f.id, debiles: d.id },
    });
    return `\`${nombre}\` crea su propio bloque de control. Cree ser el único dueño.`;
  }

  copiar(destino: string, origen: string, tipo: string) {
    this.empezar();
    const o = this.de(origen);
    const ctl = this.duenos.get(o.id)!;
    const d = this.variable(destino, tipo, "dueño", o.hacia);
    this.duenos.set(d.id, ctl);
    ctl.fuertes += 1;
    this.pintar(ctl);
    this.foco = ctl.celdas?.fuertes;
    return `Copiar suma un dueño: ahora son ${ctl.fuertes}.`;
  }

  observador(destino: string, origen: string, tipo: string) {
    this.empezar();
    const o = this.de(origen);
    const ctl = this.duenos.get(o.id)!;
    const d = this.variable(destino, tipo, "observa", o.hacia);
    this.duenos.set(d.id, ctl);
    this.debiles.add(d.id);
    ctl.debiles += 1;
    this.pintar(ctl);
    this.foco = ctl.celdas?.debiles;
    return `\`${destino}\` observa: apunta al mismo bloque de control y no cuenta como dueño.`;
  }

  bloquear(destino: string, origen: string, tipo: string) {
    this.empezar();
    const w = this.de(origen);
    const ctl = this.duenos.get(w.id);
    if (!ctl || ctl.fuertes === 0) {
      this.variable(destino, tipo, "nullptr");
      return `\`lock()\` devuelve un puntero nulo: el objeto ya murió.`;
    }
    const d = this.variable(destino, tipo, "dueño", w.hacia);
    this.duenos.set(d.id, ctl);
    ctl.fuertes += 1;
    this.pintar(ctl);
    return `\`lock()\` da un dueño más mientras dure \`${destino}\`.`;
  }

  enlazar(de: string, campo: string, a: string, debil = false) {
    this.empezar();
    const bloque = this.bloques.get(this.de(de).hacia!)!;
    const c = bloque.ranuras
      .map((r) => this.cosas.get(r)!)
      .find((x) => x.nombre === campo)!;
    const p = this.de(a);
    const ctl = this.duenos.get(p.id)!;
    c.hacia = p.hacia;
    c.valor = debil ? "observa" : "dueño";
    this.duenos.set(c.id, ctl);
    if (debil) {
      this.debiles.add(c.id);
      ctl.debiles += 1;
    } else ctl.fuertes += 1;
    this.pintar(ctl);
    this.foco = c.id;
    return debil
      ? `\`${campo}\` observa a \`${a}\`, sin ser dueño.`
      : `El campo \`${campo}\` es un dueño más de \`${a}\`.`;
  }

  private soltarRef(c: Cosa) {
    const ctl = this.duenos.get(c.id);
    if (!ctl) return;
    this.duenos.delete(c.id);
    c.hacia = undefined;
    c.valor = "nullptr";
    if (this.debiles.delete(c.id)) ctl.debiles -= 1;
    else {
      ctl.fuertes -= 1;
      if (ctl.fuertes === 0) this.acabar(ctl);
    }
    this.pintar(ctl);
    if (ctl.fuertes === 0 && ctl.debiles === 0)
      for (const id of ctl.bloques) {
        const b = this.bloques.get(id)!;
        if (!b.liberado) this.soltar(b);
      }
  }
  private acabar(ctl: Control) {
    const o = this.cosas.get(ctl.objeto)!;
    if (o.estado !== "vivo") {
      this.caer(
        "doble-destruir",
        "Segundo destructor sobre el mismo objeto: otro grupo de dueños ya lo borró.",
      );
      return;
    }
    this.morirCosa(o);
    const b = this.bloques.get(o.sitio)!;
    for (const r of b.ranuras) {
      const c = this.cosas.get(r)!;
      if (c.id !== o.id) this.soltarRef(c);
    }
  }

  soltarPuntero(nombre: string) {
    this.empezar();
    this.soltarRef(this.de(nombre));
    const c = this.de(nombre);
    this.foco = c.id;
    return `\`${nombre}\` suelta.`;
  }

  terminar() {
    this.empezar();
    const marco = this.marco();
    const propias = [...this.cosas.values()].filter(
      (c) => c.sitio === marco.id,
    );
    for (const c of propias.reverse()) this.soltarRef(c);
    const fallo = this.falloActual;
    const texto = this.salir();
    this.falloActual = fallo;
    return texto;
  }

  viveObjeto(puntero: string) {
    const ctl = this.duenos.get(this.de(puntero).id);
    return Boolean(ctl && ctl.fuertes > 0);
  }
  cuentas(puntero: string) {
    const ctl = this.duenos.get(this.de(puntero).id);
    return ctl ? ([ctl.fuertes, ctl.debiles] as const) : ([0, 0] as const);
  }
  fuga() {
    this.empezar();
    this.falloActual = {
      id: "fuga",
      titulo: "Fuga: dos objetos vivos que nadie puede alcanzar",
      norma: "[util.smartptr.shared]",
    };
    return "Ninguno llegó a cero, y nadie imprime `muere`.";
  }
  salidaActual() {
    return [...this.salida];
  }
}

export type Capitulo =
  | "unico"
  | "entregar"
  | "compartido"
  | "grupos"
  | "ciclo"
  | "padre-hijo"
  | "observar"
  | "libre";

type Prog = {
  codigo: readonly string[];
  correr: (m: MemoriaPropiedad, g: Grabador<FotoMemoria>) => void;
};

export const PROGRAMAS: Record<Exclude<Capitulo, "libre">, Prog> = {
  unico: {
    codigo: [
      "{",
      "    auto p = std::make_unique<Pedido>(42);",
      "    auto q = p;",
      "    auto r = std::move(p);",
      "}",
    ],
    correr(m, g) {
      g.paso(1, () => m.unico("p", "Pedido", "42"));
      g.pregunta(2, {
        ...pregunta(
          "`auto q = p;` pediría dos dueños. ¿Compila?",
          { no: "No", si: "Sí" },
          "`unique_ptr` es solo movible: lo viste en el tema anterior.",
        ),
        acierto:
          "No. Clang dice: call to implicitly-deleted copy constructor of 'unique_ptr<Pedido>'. Nunca hay dos dueños.",
        respuesta: () => "no",
      });
      g.paso(3, () => m.transferir("r", "p", "unique_ptr<Pedido>"));
      g.paso(4, () => {
        m.soltarPuntero("r");
        return "Al salir del bloque, `r` se destruye y borra el `Pedido`. No hay `delete` en ninguna parte.";
      });
    },
  },
  entregar: {
    codigo: [
      "std::unique_ptr<Pedido> crear_pedido(int id);",
      "void archivar(std::unique_ptr<Pedido> p);",
      "",
      "auto mio = crear_pedido(7);",
      "archivar(std::move(mio));",
    ],
    correr(m, g) {
      g.paso(
        3,
        () => m.unico("mio", "Pedido", "7"),
        "La firma lo dice: lo que recibes es tuyo. Si no lo guardas, se libera solo.",
      );
      g.pregunta(4, {
        ...pregunta(
          "`archivar` recibe `unique_ptr` por valor. ¿Quién es dueño cuando corre?",
          {
            funcion: "`archivar`: ahora es suyo",
            yo: "`mio` sigue siéndolo",
            dos: "Los dos",
          },
          "Por valor, y sin copia: hay que transferirlo.",
        ),
        acierto: "`archivar`. «Me lo entregas: ahora es mío.»",
        respuesta: () => (m.viveObjeto("p") ? "funcion" : "yo"),
      });
      g.paso(4, () => {
        m.entrar("archivar()");
        return m.transferir("p", "mio", "unique_ptr<Pedido>");
      });
      g.paso(
        4,
        () => m.terminar(),
        "Al terminar, `p` se destruye con el pedido. `mio` quedó nulo.",
      );
    },
  },
  compartido: {
    codigo: [
      'auto a = std::make_shared<Documento>("informe");',
      "auto b = a;",
      "{",
      "    auto c = a;",
      "}",
      "a.reset();",
      "// el documento sigue vivo: b lo sostiene",
      "b.reset();",
    ],
    correr(m, g) {
      const T = "shared_ptr<Doc>";
      g.paso(0, () => m.compartido("a", "Documento", '"informe"'));
      g.paso(1, () => m.copiar("b", "a", T));
      g.paso(3, () => m.copiar("c", "a", T));
      g.pregunta(4, {
        ...pregunta(
          "Termina el bloque y muere `c`. ¿Cuántos dueños quedan?",
          { "2": "2", "3": "3", "1": "1" },
          "Una copia deja de contar cuando se destruye.",
        ),
        acierto: "2.",
        respuesta: () => String(m.cuentas("a")[0]),
      });
      g.paso(4, () => m.soltarPuntero("c"), "Al morir `c`, el contador baja.");
      g.pregunta(5, {
        ...pregunta(
          "`a.reset()` suelta a un dueño. ¿Muere el documento?",
          { no: "No: `b` lo sostiene", si: "Sí: `reset` libera el objeto" },
          "Muere cuando el contador llega a cero.",
        ),
        acierto: "No. `reset` suelta solo a ese dueño.",
        respuesta: () => (m.viveObjeto("b") ? "no" : "si"),
      });
      g.paso(5, () => m.soltarPuntero("a"), "Queda uno.");
      g.paso(
        7,
        () => m.soltarPuntero("b"),
        "El último dueño suelta: corre el destructor y vuelve la memoria. Muere donde se suelte la última copia.",
      );
    },
  },
  grupos: {
    codigo: [
      "Pedido* crudo = new Pedido(1);",
      "std::shared_ptr<Pedido> a(crudo);",
      "std::shared_ptr<Pedido> b(crudo);",
    ],
    correr(m, g) {
      g.paso(0, () => m.crudo("crudo", "Pedido", "1"));
      g.paso(1, () => m.dueñoDe("a", "crudo", "Pedido"));
      g.paso(2, () => m.dueñoDe("b", "crudo", "Pedido"));
      g.pregunta(2, {
        ...pregunta(
          "`a` y `b` apuntan al mismo objeto. ¿Cuántos dueños ve cada uno?",
          { "1": "1 cada uno", "2": "2 cada uno" },
          "Mira los dos bloques de control.",
        ),
        acierto:
          "1 cada uno: no saben el uno del otro. Copiar `a` para obtener `b` funciona porque comparten el bloque de control.",
        respuesta: () => String(m.cuentas("a")[0]),
      });
      g.paso(
        2,
        () => m.soltarPuntero("b"),
        "`b` llega a cero y borra el objeto.",
      );
      g.paso(
        2,
        () => m.soltarPuntero("a"),
        "`a` también llega a cero. ASan lo reporta con este programa. Con `make_shared` no hay puntero crudo que usar dos veces.",
      );
    },
  },
  ciclo: {
    codigo: [
      "struct Nodo {",
      "    std::shared_ptr<Nodo> otro;",
      '    ~Nodo() { std::println("muere {}", nombre); }',
      "};",
      "",
      "void prueba() {",
      '    auto a = std::make_shared<Nodo>("a");',
      '    auto b = std::make_shared<Nodo>("b");',
      "    a->otro = b;",
      "    b->otro = a;",
      "}",
    ],
    correr(m, g) {
      g.paso(5, () => m.entrar("prueba()"));
      g.paso(6, () => m.compartido("a", "Nodo", "a", ["otro"]));
      g.paso(7, () => m.compartido("b", "Nodo", "b", ["otro"]));
      g.paso(8, () => m.enlazar("a", "otro", "b"));
      g.paso(9, () => m.enlazar("b", "otro", "a"));
      g.pregunta(10, {
        ...pregunta(
          "Al salir mueren las variables `a` y `b`. ¿Llega algún contador a cero?",
          {
            no: "No: cada objeto sostiene al otro",
            si: "Sí: se liberan los dos",
          },
          "Mira los dos dueños de cada bloque: uno es la variable, el otro es un campo.",
        ),
        acierto: "No. Bajan a 1, y nadie llega a cero.",
        respuesta: () => (m.salidaActual().length === 0 ? "no" : "si"),
      });
      g.paso(
        10,
        () => m.terminar(),
        "Las variables murieron. Los objetos, no.",
      );
      g.paso(
        10,
        () => m.fuga(),
        "El programa nunca imprime `muere`. Esa es la fuga que un recolector de basura sí resuelve y que el conteo no ve.",
      );
    },
  },
  "padre-hijo": {
    codigo: [
      "struct NodoArbol {",
      "    std::shared_ptr<NodoArbol> hijo;",
      "    std::weak_ptr<NodoArbol> padre;",
      "};",
      "",
      'auto p = std::make_shared<NodoArbol>("padre");',
      'auto h = std::make_shared<NodoArbol>("hijo");',
      "p->hijo = h;",
      "h->padre = p;",
    ],
    correr(m, g) {
      g.paso([], () => m.entrar("prueba()"));
      g.paso(5, () =>
        m.compartido("p", "NodoArbol", "padre", ["hijo", "padre"]),
      );
      g.paso(6, () =>
        m.compartido("h", "NodoArbol", "hijo", ["hijo", "padre"]),
      );
      g.paso(7, () => m.enlazar("p", "hijo", "h"));
      g.paso(
        8,
        () => m.enlazar("h", "padre", "p", true),
        "`std::weak_ptr<T>` (C++11) apunta al mismo bloque de control, pero no cuenta como dueño. El padre posee al hijo, y el hijo solo observa.",
      );
      g.pregunta([], {
        ...pregunta(
          "`p` tiene 1 dueño y `h` tiene 2. Al salir, ¿qué se imprime?",
          {
            "muere padre|muere hijo": "`muere padre`, `muere hijo`",
            "muere hijo|muere padre": "`muere hijo`, `muere padre`",
            nada: "Nada: es un ciclo",
          },
          "La variable `h` muere primero, pero el objeto hijo sigue sostenido por el padre.",
        ),
        acierto: "Primero el padre: llega a 0, y con él cae su campo `hijo`.",
        respuesta: () => m.salidaActual().join("|") || "nada",
      });
      g.paso([], () => m.terminar());
    },
  },
  observar: {
    codigo: [
      "auto b = std::make_shared<int>(1);",
      "std::weak_ptr<int> w = b;",
      "",
      "if (auto s = w.lock()) { /* s lo sostiene */ }",
      "",
      "b.reset();",
      "auto x = w.lock();",
    ],
    correr(m, g) {
      g.paso(0, () => m.compartido("b", "int", "1"));
      g.paso(1, () => m.observador("w", "b", "weak_ptr<int>"));
      g.paso(
        3,
        () =>
          "Un `weak_ptr` no se puede desreferenciar: el objeto podría estar muerto. `*w` no compila.",
      );
      g.paso(3, () => m.bloquear("s", "w", "shared_ptr<int>"));
      g.paso(
        3,
        () => m.soltarPuntero("s"),
        "Mientras `s` vive, el objeto no puede morir. Al cerrar el `if`, suelta.",
      );
      g.paso(
        5,
        () => m.soltarPuntero("b"),
        "Corrió el destructor, pero el bloque sigue reservado: objeto y control comparten reserva, y `w` necesita preguntar si el objeto vive.",
      );
      g.pregunta(6, {
        ...pregunta(
          "¿Qué devuelve ahora `w.lock()`?",
          {
            nulo: "Un puntero nulo",
            objeto: "El objeto, que sigue en memoria",
          },
          "Mira la casilla `dueños`.",
        ),
        acierto: "Nulo: el objeto ya murió.",
        respuesta: () => (m.cosa("x").hacia ? "objeto" : "nulo"),
      });
      g.paso(
        6,
        () => m.bloquear("x", "w", "shared_ptr<int>"),
        "Con objetos grandes y observadores longevos, es una razón para usar `new` en lugar de `make_shared`.",
      );
    },
  },
};

export function pasosDe(c: Exclude<Capitulo, "libre">) {
  const m = new MemoriaPropiedad();
  const g = new Grabador(() => m.foto());
  PROGRAMAS[c].correr(m, g);
  return g.pasos;
}

export type Operacion = "copiar" | "observar" | "reset-a" | "reset-b" | "lock";

export class Banco {
  readonly m = new MemoriaPropiedad();
  readonly codigo = ['auto a = std::make_shared<Doc>("doc");'];
  readonly logros = new Set<string>();
  private con = new Set(["a"]);
  private locks = 0;

  constructor() {
    this.m.compartido("a", "Doc", '"doc"');
  }
  inicio(texto: string, lineas: readonly number[] = []): PasoMemoria {
    return { texto, lineas, foto: this.m.foto(), codigo: [...this.codigo] };
  }
  private hecho(linea: string, texto: string) {
    this.codigo.push(linea);
    return this.inicio(texto, [this.codigo.length - 1]);
  }
  operar(op: Operacion): PasoMemoria {
    const { m } = this;
    const fuente = this.con.has("a")
      ? "a"
      : this.con.has("b")
        ? "b"
        : undefined;
    if (op === "copiar" || op === "observar") {
      const nombre = op === "copiar" ? `b` : "w";
      if (!fuente || fuente === nombre)
        return this.inicio("Hace falta un dueño de donde partir.");
      if (this.con.has(nombre)) return this.inicio(`\`${nombre}\` ya existe.`);
      this.con.add(nombre);
      const texto =
        op === "copiar"
          ? m.copiar("b", fuente, "shared_ptr<Doc>")
          : m.observador("w", fuente, "weak_ptr<Doc>");
      return this.hecho(`auto ${nombre} = ${fuente};`, texto);
    }
    if (op === "lock") {
      if (!this.con.has("w"))
        return this.inicio("Primero necesitas un `weak_ptr`.");
      const n = `s${++this.locks}`;
      const vivo = m.viveObjeto("w");
      const texto = m.bloquear(n, "w", "shared_ptr<Doc>");
      if (!vivo) this.logros.add("lock-nulo");
      else {
        m.soltarPuntero(n);
        this.logros.add("lock");
      }
      return this.hecho(`w.lock();`, texto);
    }
    const nombre = op === "reset-a" ? "a" : "b";
    if (!this.con.has(nombre))
      return this.inicio(`\`${nombre}\` no sostiene nada.`);
    this.con.delete(nombre);
    const texto = m.soltarPuntero(nombre);
    const quedan = !this.con.has("a") && !this.con.has("b");
    if (quedan && this.con.has("w")) this.logros.add("bloque-vivo");
    return this.hecho(`${nombre}.reset();`, texto);
  }
}

export type CapituloVista =
  | "cortar"
  | "span"
  | "temporal"
  | "realoja"
  | "acortar"
  | "terminador"
  | "libre";

interface Vista {
  inicio: number;
  largo: number;
}

export class MemoriaVista extends MemoriaRecursos {
  private vistas = new Map<string, Vista>();
  reservas = 0;

  private celdasDe(hacia: string | undefined) {
    const b = this.bloque(hacia);
    return (b?.ranuras ?? []).map((r) => this.cosas.get(r)!);
  }
  override foto(): FotoMemoria {
    const f = super.foto();
    const marcadas = new Set<string>();
    for (const [id, v] of this.vistas) {
      const c = this.cosas.get(id);
      const celda = c?.hacia ? this.cosas.get(c.hacia) : undefined;
      const lista = celda ? this.celdasDe(celda.sitio) : [];
      lista
        .slice(v.inicio, v.inicio + v.largo)
        .forEach((x) => marcadas.add(x.id));
    }
    return {
      ...f,
      monton: f.monton.map((b) => ({
        ...b,
        cajas: b.cajas.map((c) =>
          marcadas.has(c.id) ? { ...c, foco: true } : c,
        ),
      })),
    };
  }

  dueno(nombre: string, valores: readonly string[], tipo: string) {
    this.empezar();
    const hacia = this.bloqueDeEnteros(valores.length, [...valores]);
    this.bloques.get(hacia)!.etiqueta = `${valores.length} elementos`;
    this.crear({
      nombre,
      tipo,
      valor: `size ${valores.length}`,
      estado: "vivo",
      sitio: this.marco().id,
      hacia,
    });
    this.reservas += 1;
    return `\`${nombre}\` es dueño de sus elementos, en el montón.`;
  }

  vista(
    nombre: string,
    de: string,
    inicio: number,
    largo: number,
    tipo: string,
  ) {
    this.empezar();
    const o = this.de(de);
    const propia = this.vistas.get(o.id);
    const base = propia
      ? this.celdasDe(this.cosas.get(o.hacia!)!.sitio)
      : this.celdasDe(o.hacia);
    const desde = (propia?.inicio ?? 0) + inicio;
    const v = this.crear({
      nombre,
      tipo,
      valor: `tamaño ${largo}`,
      estado: "vivo",
      sitio: this.marco().id,
      hacia: base[desde]!.id,
    });
    this.vistas.set(v.id, { inicio: desde, largo });
    return `\`${nombre}\` guarda un puntero y un tamaño: ${largo}.`;
  }

  leer(nombre: string) {
    this.empezar();
    const c = this.de(nombre);
    const motivo = this.motivo(c);
    if (motivo) {
      this.caer(motivo);
      return undefined;
    }
    const v = this.vistas.get(c.id)!;
    const celdas = this.celdasDe(this.cosas.get(c.hacia!)!.sitio);
    return celdas.slice(v.inicio, v.inicio + v.largo).map((x) => x.valor ?? "");
  }
  escribir(nombre: string, k: number, valor: string) {
    this.empezar();
    const c = this.de(nombre);
    const v = this.vistas.get(c.id)!;
    const celda = this.celdasDe(this.cosas.get(c.hacia!)!.sitio)[v.inicio + k]!;
    celda.valor = valor;
    this.foco = celda.id;
  }
  realojar(nombre: string, extra: readonly string[]) {
    this.empezar();
    const o = this.de(nombre);
    const viejo = this.bloque(o.hacia)!;
    const valores = [
      ...viejo.ranuras.map((r) => this.cosas.get(r)!.valor ?? ""),
      ...extra,
    ];
    o.hacia = this.bloqueDeEnteros(valores.length, valores);
    this.bloques.get(o.hacia)!.etiqueta = `${valores.length} elementos`;
    o.valor = `size ${valores.length}`;
    this.soltar(viejo);
    this.foco = o.hacia;
    this.reservas += 1;
    return `\`${nombre}\` se muda a otro bloque y devuelve el viejo.`;
  }
  acortar(nombre: string, largo: number) {
    this.empezar();
    const o = this.de(nombre);
    this.celdasDe(o.hacia).forEach((c, k) => {
      if (k >= largo) c.estado = "destruido";
    });
    o.valor = `size ${largo}`;
    this.foco = o.id;
    return `\`${nombre}\` se acorta en el mismo bloque.`;
  }
  morirDueno(nombre: string) {
    this.empezar();
    const o = this.de(nombre);
    const b = this.bloque(o.hacia);
    if (b) this.soltar(b);
    o.estado = "destruido";
    o.hacia = undefined;
    this.foco = o.id;
    return `\`${nombre}\` muere, y con ella sus elementos.`;
  }
  puts(nombre: string) {
    this.empezar();
    const c = this.de(nombre);
    const celdas = this.celdasDe(this.cosas.get(c.hacia!)!.sitio);
    const v = this.vistas.get(c.id)!;
    const leidos: string[] = [];
    for (const x of celdas.slice(v.inicio)) {
      if (x.valor === "\\0") break;
      leidos.push(x.valor ?? "");
    }
    this.salida.push(leidos.join(""));
    return "`puts` lee hasta el primer `\\0`, que está tres caracteres más allá.";
  }
  imprimirTexto(t: string) {
    this.salida.push(t);
  }
  usarVista(nombre: string) {
    const r = this.leer(nombre);
    if (!r) return `${this.foto().fallo!.titulo}. La norma no dice qué pasa.`;
    this.salida.push(r.join(""));
    return `\`${nombre}\` lee «${r.join("")}».`;
  }
  sumar(nombre: string) {
    const r = this.leer(nombre)!;
    const total = r.reduce((a, b) => a + Number(b), 0);
    this.salida.push(String(total));
    return `Suma ${r.join(" + ")} = ${total}, sin saber si viene de un vector o de un array.`;
  }
}

const letras = (t: string) => [...t].map((c) => (c === " " ? "␣" : c));

type ProgV = {
  codigo: readonly string[];
  correr: (m: MemoriaVista, g: Grabador<FotoMemoria>) => void;
};

export const VISTAS: Record<Exclude<CapituloVista, "libre">, ProgV> = {
  cortar: {
    codigo: [
      'std::string texto = "uno dos tres";',
      "std::string_view v = texto;",
      "std::string_view medio = v.substr(4, 3);",
    ],
    correr(m, g) {
      g.paso(0, () => m.dueno("texto", letras("uno dos tres"), "std::string"));
      g.paso(1, () => m.vista("v", "texto", 0, 12, "string_view"));
      g.pregunta(2, {
        ...pregunta(
          "`substr` en una vista, ¿copia los caracteres?",
          {
            no: "No: mueve el puntero y cambia el tamaño",
            si: "Sí, como en `std::string`",
          },
          "Una vista no es dueña de nada: no tiene dónde guardar una copia.",
        ),
        acierto: "No. Es O(1), y `medio.data()` es `texto.data() + 4`.",
        respuesta: () => (m.reservas === 1 ? "no" : "si"),
      });
      g.paso(2, () => m.vista("medio", "v", 4, 3, "string_view"));
      g.paso(
        2,
        () => m.usarVista("medio"),
        "Un analizador que parte un archivo de un megabyte en un millón de palabras puede hacerlo sin una reserva por palabra.",
      );
    },
  },
  span: {
    codigo: [
      "int suma(std::span<const int> s);",
      "",
      "std::vector<int> v{1, 2, 3, 4};",
      "suma(std::span(v).subspan(1, 2));",
      "",
      "std::span<int> e = v;",
      "e[0] = 9;",
    ],
    correr(m, g) {
      g.paso(2, () => m.dueno("v", ["1", "2", "3", "4"], "std::vector<int>"));
      g.paso(
        3,
        () => m.vista("s", "v", 1, 2, "span<const int>"),
        "`subspan(1, 2)` son los elementos 2 y 3.",
      );
      g.paso(3, () => m.sumar("s"));
      g.paso(
        5,
        () => m.vista("e", "v", 0, 4, "span<int>"),
        "Sin `const`, la función puede escribir.",
      );
      g.pregunta(6, {
        ...pregunta(
          "`e[0] = 9`. ¿Qué vale `v[0]` después?",
          { "9": "9", "1": "1" },
          "Una vista no copia.",
        ),
        acierto:
          "9: escribir en la vista es escribir en el dueño. `string_view`, en cambio, siempre es de solo lectura.",
        respuesta: () => m.leer("e")![0]!,
      });
      g.paso(6, () => {
        m.escribir("e", 0, "9");
        return "Se escribió en el bloque del vector.";
      });
    },
  },
  temporal: {
    codigo: [
      "std::string nombre();",
      "",
      "std::string_view v = nombre();",
      'std::println("{}", v);',
    ],
    correr(m, g) {
      g.paso(
        2,
        () => m.dueno("temporal", letras("Ana"), "std::string"),
        "`nombre()` devuelve un `std::string` temporal.",
      );
      g.paso(
        2,
        () => m.vista("v", "temporal", 0, 3, "string_view"),
        "`string_view` se construye desde él y copia un puntero. No hay ninguna referencia que alargue nada.",
      );
      g.pregunta(2, {
        ...pregunta(
          "Llega el punto y coma. ¿Se alarga la vida del temporal?",
          { no: "No: muere aquí", si: "Sí: `v` lo mantiene vivo" },
          "Una vista no alarga la vida de nada.",
        ),
        acierto: "No: `v` queda colgando.",
        respuesta: () => (m.estadoDe("v") === "vivo" ? "si" : "no"),
      });
      g.paso(
        2,
        () => m.morirDueno("temporal"),
        "El temporal muere y sus caracteres se devuelven.",
      );
      g.paso(
        3,
        () => m.usarVista("v"),
        "Clang avisa aquí con `-Wdangling-gsl`, y AddressSanitizer lo detecta al correr: `heap-use-after-free`.",
      );
    },
  },
  realoja: {
    codigo: [
      "std::vector<int> v{1, 2, 3};",
      "std::span<int> s = v;",
      "v.push_back(4);",
      'std::println("{}", s[0]);',
    ],
    correr(m, g) {
      g.paso(0, () => m.dueno("v", ["1", "2", "3"], "std::vector<int>"));
      g.paso(1, () => m.vista("s", "v", 0, 3, "std::span<int>"));
      g.pregunta(2, {
        ...pregunta(
          "`v` sigue vivo. ¿Basta con eso para usar `s` después del `push_back`?",
          { no: "No: también debe seguir en el mismo sitio", si: "Sí" },
          "Una vista apunta al bloque actual.",
        ),
        acierto:
          "No. Es la realocación del vector dinámico. Con `string_view` sobre `nombres[0]` pasa lo mismo.",
        respuesta: () => (m.estadoDe("s") === "vivo" ? "si" : "no"),
      });
      g.paso(2, () => m.realojar("v", ["4"]));
      g.paso(
        3,
        () => m.usarVista("s"),
        "ASan informa `heap-use-after-free` y Clang no avisa al compilar: ningún compilador ve todos estos casos. El tema de contenedores lo llamará invalidación.",
      );
    },
  },
  acortar: {
    codigo: [
      'std::string texto = "uno dos tres";',
      "std::string_view v = texto;",
      "texto.resize(3);",
    ],
    correr(m, g) {
      g.paso(0, () => m.dueno("texto", letras("uno dos tres"), "std::string"));
      g.paso(1, () => m.vista("v", "texto", 0, 12, "string_view"));
      g.paso(
        2,
        () => m.acortar("texto", 3),
        "Aunque no se realoque, una vista no se entera de que acortaste el texto: sigue diciendo tamaño 12.",
      );
    },
  },
  terminador: {
    codigo: [
      'std::string_view t = "abcdef";',
      "auto sub = t.substr(0, 3);",
      "std::puts(sub.data());",
    ],
    correr(m, g) {
      g.paso(0, () =>
        m.dueno("literal", [...letras("abcdef"), "\\0"], "const char[7]"),
      );
      g.paso(0, () => m.vista("t", "literal", 0, 6, "string_view"));
      g.paso(1, () => m.vista("sub", "t", 0, 3, "string_view"));
      g.pregunta(2, {
        ...pregunta(
          "`data()` da un puntero, y `puts` es de C. ¿Qué imprime?",
          { abcdef: "abcdef", abc: "abc" },
          "`puts` no conoce el tamaño de la vista.",
        ),
        acierto:
          "abcdef. Para hablar con C, crea un `std::string` a partir de la vista.",
        respuesta: () => m.foto().salida.at(-1) ?? "",
      });
      g.paso(2, () => m.puts("sub"));
    },
  },
};

export function pasosVista(c: Exclude<CapituloVista, "libre">) {
  const m = new MemoriaVista();
  const g = new Grabador(() => m.foto());
  VISTAS[c].correr(m, g);
  return g.pasos;
}

export type OperacionVista = "vista" | "leer" | "crecer" | "morir";

export class BancoVista {
  readonly m = new MemoriaVista();
  readonly codigo = ['std::string s = "uno dos";'];
  readonly logros = new Set<string>();
  private conVista = false;
  private vive = true;

  constructor() {
    this.m.dueno("s", letras("uno dos"), "std::string");
  }
  inicio(texto: string, lineas: readonly number[] = []): PasoMemoria {
    return { texto, lineas, foto: this.m.foto(), codigo: [...this.codigo] };
  }
  private hecho(linea: string, texto: string) {
    this.codigo.push(linea);
    return this.inicio(texto, [this.codigo.length - 1]);
  }
  private causa: string | undefined;
  operar(op: OperacionVista): PasoMemoria {
    const { m } = this;
    if (op === "vista") {
      if (!this.vive) return this.inicio("`s` ya no existe.");
      const texto = m.vista("v", "s", 4, 3, "string_view");
      this.conVista = true;
      this.causa = undefined;
      return this.hecho(
        "std::string_view v = std::string_view(s).substr(4, 3);",
        texto,
      );
    }
    if (op === "leer") {
      if (!this.conVista) return this.inicio("Primero crea una vista.");
      const texto = m.usarVista("v");
      if (m.foto().fallo) this.logros.add(this.causa ?? "cuelga");
      else this.logros.add("lee");
      return this.hecho('std::println("{}", v);', texto);
    }
    if (op === "crecer") {
      if (!this.vive) return this.inicio("`s` ya no existe.");
      if (this.conVista) {
        this.causa = "realoja";
      }
      return this.hecho('s += " tres";', m.realojar("s", letras(" tres")));
    }
    if (!this.vive) return this.inicio("`s` ya no existe.");
    this.vive = false;
    if (this.conVista) this.causa = "dueno";
    return this.hecho("// s termina su vida", m.morirDueno("s"));
  }
}
