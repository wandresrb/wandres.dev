export class ArchivoM {
  constructor(
    readonly carpeta: string,
    readonly nombre: string,
  ) {}
  get ruta() {
    return unir(this.carpeta, this.nombre);
  }
}

export class ObjetoM {
  constructor(readonly texto: string) {}
}

export type Dato =
  | number
  | boolean
  | string
  | readonly Dato[]
  | ReadonlyMap<string, Dato>
  | ArchivoM
  | ObjetoM;

interface Celda {
  id: number;
  dato: Dato;
}

export interface ValorVisto {
  id: number;
  texto: string;
  tipo: string;
}

export interface Evento {
  archivo: string;
  linea: number;
  variables: readonly { nombre: string; valor: number }[];
  valores: readonly ValorVisto[];
  nuevos: readonly number[];
  salida: readonly string[];
  recorrido: readonly string[];
  objetivos: readonly {
    nombre: string;
    fuentes: readonly string[];
    argumentos?: Readonly<Record<string, string>>;
  }[];
  nota?: string;
  error?: string;
  errorReal?: boolean;
}

export interface Traza {
  eventos: readonly Evento[];
  error?: { archivo: string; linea: number; mensaje: string };
  datos: Readonly<Record<string, Dato>>;
  textos: Readonly<Record<string, string>>;
  objetivos: Evento["objetivos"];
}

class Fallo extends Error {
  constructor(
    mensaje: string,
    readonly linea?: number,
    readonly real = false,
  ) {
    super(mensaje);
  }
}

const unir = (carpeta: string, nombre: string) =>
  carpeta ? `${carpeta}/${nombre}` : nombre;

export function mostrar(d: Dato, dentro = false): string {
  if (typeof d === "string") return dentro ? `'${d}'` : d;
  if (typeof d === "number" || typeof d === "boolean") return String(d);
  if (d instanceof ArchivoM) return `${d.nombre} [${d.carpeta || "."}/]`;
  if (d instanceof ObjetoM) return d.texto;
  if (d instanceof Map)
    return `{${[...d.entries()].map(([k, v]) => `'${k}': ${mostrar(v, true)}`).join(", ")}}`;
  return `[${(d as readonly Dato[]).map((x) => mostrar(x, true)).join(", ")}]`;
}

const aplanar = (d: readonly Dato[]): Dato[] =>
  d.flatMap((x) =>
    Array.isArray(x) ? aplanar(x as readonly Dato[]) : [x as Dato],
  );

const visible = (d: Dato) => mostrar(d, true);

function tipoDe(d: Dato) {
  if (typeof d === "string") return "cadena";
  if (typeof d === "number") return "entero";
  if (typeof d === "boolean") return "booleano";
  if (d instanceof ArchivoM) return "archivo";
  if (d instanceof ObjetoM) return "objeto";
  if (d instanceof Map) return "diccionario";
  return "array";
}

type Clase =
  "nombre" | "numero" | "cadena" | "fcadena" | "signo" | "fin" | "eof";
interface Token {
  clase: Clase;
  texto: string;
  linea: number;
}

const SIGNOS = ["+=", "==", "!=", "<=", ">=", "=", "+", "-", "*", "/", "%"];
const SIMPLES = [..."()[]{},:.?<>"];

function tokens(fuente: string): Token[] {
  const out: Token[] = [];
  let linea = 0;
  let hondo = 0;
  let i = 0;
  const dar = (clase: Clase, texto: string) =>
    out.push({ clase, texto, linea });
  while (i < fuente.length) {
    const c = fuente[i]!;
    if (c === "\n") {
      if (hondo === 0) dar("fin", "\n");
      linea += 1;
      i += 1;
    } else if (c === " " || c === "\t" || c === "\r") {
      i += 1;
    } else if (c === "#") {
      while (i < fuente.length && fuente[i] !== "\n") i += 1;
    } else if (c === '"') {
      throw new Fallo(
        "Las comillas dobles no existen en este lenguaje: las cadenas van con comillas simples.",
        linea,
      );
    } else if (c === "'" || (c === "f" && fuente[i + 1] === "'")) {
      const clase = c === "f" ? "fcadena" : "cadena";
      if (c === "f") i += 1;
      const fin = fuente.indexOf("'", i + 1);
      const salto = fuente.indexOf("\n", i + 1);
      if (fin < 0 || (salto >= 0 && salto < fin))
        throw new Fallo("Esta cadena no se cierra.", linea);
      dar(clase, fuente.slice(i + 1, fin));
      i = fin + 1;
    } else if (/[0-9]/.test(c)) {
      const m = /^[0-9]+/.exec(fuente.slice(i))![0];
      dar("numero", m);
      i += m.length;
    } else if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(fuente.slice(i))![0];
      dar("nombre", m);
      i += m.length;
    } else {
      const doble = SIGNOS.find((s) => fuente.startsWith(s, i));
      const signo = doble ?? (SIMPLES.includes(c) ? c : undefined);
      if (!signo) throw new Fallo(`No entiendo el signo ${c}.`, linea);
      if ("([{".includes(signo)) hondo += 1;
      if (")]}".includes(signo)) hondo = Math.max(0, hondo - 1);
      dar("signo", signo);
      i += signo.length;
    }
  }
  dar("fin", "\n");
  dar("eof", "");
  return out;
}

type Expr = () => Celda;
interface Sentencia {
  linea: number;
  correr: () => void;
}

class Corte {
  constructor(readonly tipo: "break" | "continue") {}
}

const VETADAS: Readonly<Record<string, string>> = {
  def: "def no existe: en este lenguaje no se definen funciones. Para repetir, usa foreach.",
  class: "class no existe: en este lenguaje no se definen tipos.",
  lambda: "lambda no existe: en este lenguaje no se definen funciones.",
  return: "return no existe: no hay funciones de las que volver.",
  while:
    "while no existe: el único bucle es foreach, que siempre termina porque recorre algo finito.",
  for: "for no existe: el bucle se escribe foreach x : lista.",
};
const FUERA = ["build_machine", "target_machine"];

export interface Entorno {
  sistema: string;
  cpu: string;
  compilador: string;
}
export const ENTORNO: Entorno = {
  sistema: "darwin",
  cpu: "aarch64",
  compilador: "clang",
};

function paraMensaje(d: Dato, dentro = false): string {
  if (d instanceof Map)
    return `{${[...d.entries()].map(([k, v]) => `'${k}' : ${paraMensaje(v, true)}`).join(", ")}}`;
  if (Array.isArray(d))
    return `[${(d as readonly Dato[]).map((x) => paraMensaje(x, true)).join(", ")}]`;
  return mostrar(d, dentro);
}
const MAX_EVENTOS = 2000;

class Interprete {
  private vars = new Map<string, Celda>();
  private siguiente = 1;
  private nacidos: number[] = [];
  private errorReal = false;
  private salida: string[] = [];
  private recorrido: string[] = [];
  private objetivos: Evento["objetivos"][number][] = [];
  private version = "undefined";
  private visitadas = new Set<string>();
  private carpeta = "";
  private archivo = "meson.build";
  private linea = 0;
  readonly eventos: Evento[] = [];

  constructor(
    private readonly archivos: Readonly<Record<string, string>>,
    private readonly conArbol: boolean,
    private readonly entorno: Entorno = ENTORNO,
  ) {}

  private nueva(dato: Dato): Celda {
    const celda = { id: this.siguiente, dato };
    this.siguiente += 1;
    this.nacidos.push(celda.id);
    return celda;
  }

  private anotar(nota?: string, error?: string) {
    if (!error && this.eventos.length >= MAX_EVENTOS)
      throw new Fallo(
        "Son demasiados pasos para mostrarlos: el modelo corta aquí. Meson sí terminaría.",
      );
    const vistos = new Map<number, Celda>();
    for (const c of this.vars.values()) vistos.set(c.id, c);
    this.eventos.push({
      archivo: this.archivo,
      linea: this.linea,
      variables: [...this.vars].map(([nombre, c]) => ({
        nombre,
        valor: c.id,
      })),
      valores: [...vistos.values()]
        .sort((a, b) => a.id - b.id)
        .map((c) => ({
          id: c.id,
          texto: visible(c.dato),
          tipo: tipoDe(c.dato),
        })),
      nuevos: this.nacidos.filter((id) => vistos.has(id)),
      salida: [...this.salida],
      recorrido: [...this.recorrido],
      objetivos: this.objetivos.map((o) => ({ ...o })),
      ...(nota ? { nota } : {}),
      ...(error ? { error } : {}),
      ...(error && this.errorReal ? { errorReal: true } : {}),
    });
    this.nacidos = [];
  }

  private analizar(fuente: string): Sentencia[] {
    const ts = tokens(fuente);
    let p = 0;
    const mira = () => ts[p]!;
    const es = (texto: string) =>
      mira().texto === texto &&
      (mira().clase === "signo" || mira().clase === "nombre");
    const toma = (texto: string) => {
      if (!es(texto)) return false;
      p += 1;
      return true;
    };
    const pide = (texto: string) => {
      if (!toma(texto)) throw new Fallo(`Aquí falta ${texto}.`, mira().linea);
    };
    const nombre = () => {
      const t = mira();
      if (t.clase !== "nombre") throw new Fallo("Aquí va un nombre.", t.linea);
      p += 1;
      return t.texto;
    };

    const lista = (cierre: string, una: () => void) => {
      while (!es(cierre)) {
        una();
        if (!toma(",")) break;
      }
      pide(cierre);
    };

    const argumentos = () => {
      const orden: Expr[] = [];
      const nombrados = new Map<string, Expr>();
      lista(")", () => {
        if (mira().clase === "nombre" && ts[p + 1]?.texto === ":") {
          const clave = nombre();
          p += 1;
          nombrados.set(clave, expresion());
        } else orden.push(expresion());
      });
      return { orden, nombrados };
    };

    const primario = (): Expr => {
      const t = mira();
      if (t.clase === "numero" || t.clase === "cadena") {
        p += 1;
        const dato = t.clase === "numero" ? Number(t.texto) : t.texto;
        return () => this.nueva(dato);
      }
      if (t.clase === "fcadena") {
        p += 1;
        return () => this.nueva(this.formatear(t.texto));
      }
      if (toma("(")) {
        const e = expresion();
        pide(")");
        return e;
      }
      if (toma("[")) {
        const items: Expr[] = [];
        lista("]", () => items.push(expresion()));
        return () => this.nueva(items.map((e) => e().dato));
      }
      if (toma("{")) {
        const items: [Expr, Expr][] = [];
        lista("}", () => {
          const k = expresion();
          pide(":");
          items.push([k, expresion()]);
        });
        return () =>
          this.nueva(
            new Map(items.map(([k, v]) => [String(k().dato), v().dato])),
          );
      }
      if (t.clase === "nombre") {
        p += 1;
        if (t.texto === "true" || t.texto === "false") {
          const dato = t.texto === "true";
          return () => this.nueva(dato);
        }
        if (toma("(")) {
          const { orden, nombrados } = argumentos();
          return () =>
            this.llamar(
              t.texto,
              orden.map((e) => e().dato),
              new Map([...nombrados].map(([k, e]) => [k, e().dato])),
            );
        }
        return () => this.leer(t.texto);
      }
      throw new Fallo(
        `No esperaba ${t.texto.trim() || "el fin de la línea"}.`,
        t.linea,
      );
    };

    const posfijo = (): Expr => {
      let e = primario();
      for (;;) {
        if (toma(".")) {
          const metodo = nombre();
          pide("(");
          const { orden } = argumentos();
          const base = e;
          e = () =>
            this.nueva(
              this.metodo(
                base().dato,
                metodo,
                orden.map((x) => x().dato),
              ),
            );
        } else if (toma("[")) {
          const i = expresion();
          pide("]");
          const base = e;
          e = () => this.nueva(this.indice(base().dato, i().dato));
        } else return e;
      }
    };

    const binaria = (
      ops: readonly string[],
      debajo: () => Expr,
      hacer: (op: string, a: Dato, b: Dato) => Dato,
    ) => {
      return (): Expr => {
        let a = debajo();
        for (;;) {
          const op = ops.find((o) => es(o));
          if (!op) return a;
          p += 1;
          const izq = a;
          const der = debajo();
          a = () => this.nueva(hacer(op, izq().dato, der().dato));
        }
      };
    };

    const producto = binaria(["*", "/", "%"], posfijo, (op, a, b) =>
      this.producto(op, a, b),
    );
    const suma = binaria(["+", "-"], producto, (op, a, b) =>
      op === "+" ? this.sumar(a, b) : this.numero(a) - this.numero(b),
    );

    const comparacion = (): Expr => {
      const a = suma();
      const op = ["==", "!=", "<=", ">=", "<", ">", "in"].find((o) => es(o));
      if (op) {
        p += 1;
        const b = suma();
        return () => this.nueva(this.comparar(op, a().dato, b().dato));
      }
      if (es("not") && ts[p + 1]?.texto === "in") {
        p += 2;
        const b = suma();
        return () => this.nueva(!this.comparar("in", a().dato, b().dato));
      }
      return a;
    };

    const negacion = (): Expr => {
      if (toma("not")) {
        const e = negacion();
        return () => this.nueva(!this.booleano(e().dato));
      }
      return comparacion();
    };

    const conjuncion = (): Expr => {
      let a = negacion();
      while (toma("and")) {
        const izq = a;
        const der = negacion();
        a = () =>
          this.nueva(this.booleano(izq().dato) && this.booleano(der().dato));
      }
      return a;
    };

    const disyuncion = (): Expr => {
      let a = conjuncion();
      while (toma("or")) {
        const izq = a;
        const der = conjuncion();
        a = () =>
          this.nueva(this.booleano(izq().dato) || this.booleano(der().dato));
      }
      return a;
    };

    function expresion(): Expr {
      const c = disyuncion();
      if (!toma("?")) return c;
      const si = disyuncion();
      pide(":");
      const no = disyuncion();
      return () => (iSiEs(c()) ? si() : no());
    }
    const iSiEs = (c: Celda) => this.booleano(c.dato);

    const finDeLinea = () => {
      if (mira().clase !== "fin")
        throw new Fallo("Cada sentencia va en su propia línea.", mira().linea);
      p += 1;
    };

    const cuerpo = (
      cierres: readonly string[],
      abre: string,
      desde: number,
    ) => {
      const out: Sentencia[] = [];
      for (;;) {
        while (mira().clase === "fin") p += 1;
        if (mira().clase === "eof")
          throw new Fallo(`Este ${abre} no se cierra.`, desde);
        if (cierres.some((c) => es(c))) return out;
        out.push(sentencia());
      }
    };

    const sentencia = (): Sentencia => {
      const t = mira();
      const vetada = t.clase === "nombre" ? VETADAS[t.texto] : undefined;
      if (vetada) throw new Fallo(vetada, t.linea);
      if (toma("if")) return condicional(t.linea);
      if (toma("foreach")) return bucle(t.linea);
      if (toma("break") || toma("continue")) {
        finDeLinea();
        const corte = new Corte(t.texto as "break" | "continue");
        return {
          linea: t.linea,
          correr: () => {
            this.anotar(`${t.texto}`);
            throw corte;
          },
        };
      }
      const siguiente = ts[p + 1];
      if (
        t.clase === "nombre" &&
        (siguiente?.texto === "=" || siguiente?.texto === "+=") &&
        siguiente.clase === "signo"
      ) {
        p += 2;
        const e = expresion();
        finDeLinea();
        const destino = t.texto;
        return siguiente.texto === "="
          ? {
              linea: t.linea,
              correr: () => {
                this.vars.set(destino, e());
                this.anotar();
              },
            }
          : {
              linea: t.linea,
              correr: () => {
                const antes = this.leer(destino);
                this.vars.set(
                  destino,
                  this.nueva(this.sumar(antes.dato, e().dato)),
                );
                this.anotar();
              },
            };
      }
      const e = expresion();
      finDeLinea();
      return {
        linea: t.linea,
        correr: () => {
          e();
          this.anotar();
        },
      };
    };

    const condicional = (linea: number): Sentencia => {
      const ramas: { linea: number; c: Expr; s: Sentencia[] }[] = [];
      let c = expresion();
      finDeLinea();
      let inicio = linea;
      let otro: Sentencia[] = [];
      for (;;) {
        const s = cuerpo(["elif", "else", "endif"], "if", linea);
        ramas.push({ linea: inicio, c, s });
        inicio = mira().linea;
        if (toma("elif")) {
          c = expresion();
          finDeLinea();
          continue;
        }
        if (toma("else")) {
          finDeLinea();
          otro = cuerpo(["endif"], "if", linea);
        }
        pide("endif");
        finDeLinea();
        break;
      }
      return {
        linea,
        correr: () => {
          for (const r of ramas) {
            this.linea = r.linea;
            const v = this.booleano(r.c().dato);
            this.anotar(`la condición da ${v}`);
            if (v) {
              this.correr(r.s);
              return;
            }
          }
          this.correr(otro);
        },
      };
    };

    const bucle = (linea: number): Sentencia => {
      const nombres = [nombre()];
      if (toma(",")) nombres.push(nombre());
      pide(":");
      const e = expresion();
      finDeLinea();
      const s = cuerpo(["endforeach"], "foreach", linea);
      pide("endforeach");
      finDeLinea();
      return {
        linea,
        correr: () => {
          const dato = e().dato;
          for (const fila of this.vueltas(dato, nombres.length)) {
            this.linea = linea;
            nombres.forEach((n, i) => this.vars.set(n, this.nueva(fila[i]!)));
            this.anotar(
              nombres.map((n, i) => `${n} = ${visible(fila[i]!)}`).join(", "),
            );
            try {
              this.correr(s);
            } catch (x) {
              if (!(x instanceof Corte)) throw x;
              if (x.tipo === "break") return;
            }
          }
        },
      };
    };

    const todas: Sentencia[] = [];
    for (;;) {
      while (mira().clase === "fin") p += 1;
      if (mira().clase === "eof") return todas;
      const suelta = ["endif", "endforeach", "else", "elif"].find((c) => es(c));
      if (suelta)
        throw new Fallo(`Sobra este ${suelta}: nada lo abrió.`, mira().linea);
      todas.push(sentencia());
    }
  }

  private correr(s: readonly Sentencia[]) {
    for (const x of s) {
      this.linea = x.linea;
      x.correr();
    }
  }

  private leer(nombre: string) {
    const c = this.vars.get(nombre);
    if (c) return c;
    if (nombre === "host_machine" || nombre === "meson")
      return this.nueva(new ObjetoM(nombre));
    throw new Fallo(
      FUERA.includes(nombre)
        ? `${nombre} existe en Meson, pero queda fuera de este modelo.`
        : `La variable ${nombre} no existe en este punto: el archivo se ejecuta de arriba abajo.`,
    );
  }

  private formatear(plantilla: string) {
    return plantilla.replace(/@([A-Za-z_][A-Za-z0-9_]*)@/g, (_, n: string) =>
      mostrar(this.leer(n).dato),
    );
  }

  private booleano(d: Dato) {
    if (typeof d === "boolean") return d;
    throw new Fallo(
      `Una condición solo acepta true o false, y esto es un ${tipoDe(d)}: ${visible(d)}. Compara, por ejemplo s != ''.`,
    );
  }

  private numero(d: Dato) {
    if (typeof d === "number") return d;
    throw new Fallo(`Aquí hace falta un entero, y esto es: ${visible(d)}.`);
  }

  private sumar(a: Dato, b: Dato): Dato {
    if (Array.isArray(a)) return Array.isArray(b) ? [...a, ...b] : [...a, b];
    if (typeof a === "string" && typeof b === "string") return a + b;
    if (typeof a === "number" && typeof b === "number") return a + b;
    if (a instanceof Map && b instanceof Map) return new Map([...a, ...b]);
    throw new Fallo(`No se puede sumar ${visible(a)} con ${visible(b)}.`);
  }

  private producto(op: string, a: Dato, b: Dato): Dato {
    if (op === "/" && typeof a === "string" && typeof b === "string")
      return unir(a, b);
    const x = this.numero(a);
    const y = this.numero(b);
    if (op === "*") return x * y;
    if (y === 0) throw new Fallo("No se puede dividir entre cero.");
    return op === "/" ? Math.trunc(x / y) : x % y;
  }

  private comparar(op: string, a: Dato, b: Dato): boolean {
    if (op === "in") {
      if (b instanceof Map) return b.has(String(a));
      if (Array.isArray(b)) return b.some((x) => visible(x) === visible(a));
      throw new Fallo(`in pregunta dentro de un array o un diccionario.`);
    }
    if (op === "==") return visible(a) === visible(b);
    if (op === "!=") return visible(a) !== visible(b);
    const x = this.numero(a);
    const y = this.numero(b);
    if (op === "<") return x < y;
    if (op === ">") return x > y;
    return op === "<=" ? x <= y : x >= y;
  }

  private indice(a: Dato, i: Dato): Dato {
    if (a instanceof Map) {
      const v = a.get(String(i));
      if (v === undefined) throw new Fallo(`Falta la clave ${visible(i)}.`);
      return v;
    }
    if (Array.isArray(a)) {
      const v = (a as readonly Dato[])[this.numero(i)];
      if (v === undefined)
        throw new Fallo(`El array no tiene la posición ${visible(i)}.`);
      return v;
    }
    throw new Fallo(`${visible(a)} no se puede indexar.`);
  }

  private vueltas(dato: Dato, n: number): Dato[][] {
    if (Array.isArray(dato)) {
      if (n !== 1)
        throw new Fallo("Sobre un array, foreach lleva una sola variable.");
      return (dato as readonly Dato[]).map((x) => [x]);
    }
    if (dato instanceof Map) {
      if (n !== 2)
        throw new Fallo(
          "Sobre un diccionario, foreach lleva dos variables: clave y valor.",
        );
      return [...dato.entries()].map(([k, v]) => [k, v]);
    }
    throw new Fallo(`foreach no puede recorrer ${visible(dato)}.`);
  }

  private metodo(base: Dato, nombre: string, args: readonly Dato[]): Dato {
    const uno = args[0];
    if (base instanceof ObjetoM) {
      const e = this.entorno;
      if (base.texto === "host_machine") {
        if (nombre === "system") return e.sistema;
        if (nombre === "cpu_family") return e.cpu;
      }
      if (base.texto === "meson") {
        if (nombre === "project_version") return this.version;
        if (nombre === "get_compiler")
          return new ObjetoM(`compilador de ${String(uno)}`);
      }
      if (base.texto.startsWith("compilador") && nombre === "get_id")
        return e.compilador;
    }
    if (typeof base === "string") {
      if (nombre === "format")
        return base.replace(/@(\d+)@/g, (_, n: string) =>
          mostrar(args[Number(n)] ?? ""),
        );
      if (nombre === "to_upper") return base.toUpperCase();
      if (nombre === "to_lower") return base.toLowerCase();
      if (nombre === "split") return base.split(/\s+/).filter(Boolean);
      if (nombre === "contains") return base.includes(String(uno));
      if (nombre === "replace")
        return base.split(String(uno)).join(String(args[1]));
      if (nombre === "join")
        return ((uno ?? []) as readonly Dato[])
          .map((x) => mostrar(x))
          .join(base);
    }
    if (Array.isArray(base)) {
      if (nombre === "length") return base.length;
      if (nombre === "contains")
        return base.some((x) => visible(x) === visible(uno!));
      if (
        ["append", "add", "push", "extend", "insert", "remove"].includes(nombre)
      )
        throw new Fallo(
          `Los arrays no tienen ${nombre}: ningún valor cambia. Escribe lista += x, que crea un array nuevo.`,
        );
    }
    if (base instanceof Map && nombre === "keys")
      return [...base.keys()].sort();
    throw new Fallo(
      `Un ${tipoDe(base)} no tiene el método ${nombre} en este modelo: o no existe en Meson, o queda fuera del subconjunto.`,
    );
  }

  private llamar(
    nombre: string,
    args: readonly Dato[],
    nombrados: ReadonlyMap<string, Dato>,
  ): Celda {
    const nada = () => this.nueva(new ObjetoM("nada"));
    switch (nombre) {
      case "project": {
        const v = nombrados.get("version");
        if (typeof v === "string") this.version = v;
        return nada();
      }
      case "message":
        this.salida.push(
          `Message: ${args.map((a) => paraMensaje(a)).join(" ")}`,
        );
        return nada();
      case "warning":
        this.salida.push(
          `${this.archivo}:${this.linea + 1}: WARNING: ${args.map((a) => paraMensaje(a)).join(" ")}`,
        );
        return nada();
      case "error":
        throw new Fallo(
          `Problem encountered: ${args.map((a) => paraMensaje(a)).join(" ")}`,
          undefined,
          true,
        );
      case "assert":
        if (!this.booleano(args[0]!))
          throw new Fallo(
            `Assert failed: ${mostrar(args[1] ?? "")}`.trimEnd(),
            undefined,
            true,
          );
        return nada();
      case "range":
        return this.nueva(
          Array.from({ length: this.numero(args[0]!) }, (_, i) => i),
        );
      case "files":
        return this.nueva(aplanar(args).map((a) => this.archivo_(a)));
      case "subdir":
        return this.subdir(String(args[0]));
      case "executable":
        return this.ejecutable(args, nombrados);
      default:
        throw new Fallo(
          `El modelo no conoce la función ${nombre}: o no existe en Meson, o queda fuera del subconjunto.`,
        );
    }
  }

  private archivo_(a: Dato) {
    if (a instanceof ArchivoM) return a;
    const f = new ArchivoM(this.carpeta, String(a));
    this.comprobar(f.ruta, String(a));
    return f;
  }

  private comprobar(ruta: string, nombre: string) {
    if (this.conArbol && !(ruta in this.archivos))
      throw new Fallo(
        `No existe ${ruta}. La cadena ${nombre} se busca en la carpeta ${this.carpeta || "raíz"}, la del meson.build que la usa.`,
      );
  }

  private ejecutable(
    args: readonly Dato[],
    nombrados: ReadonlyMap<string, Dato>,
  ) {
    const [nombre, ...resto] = args;
    const fuentes = aplanar(resto).map((f) => this.archivo_(f).ruta);
    const juntos = new Map(nombrados);
    const kw = juntos.get("kwargs");
    juntos.delete("kwargs");
    if (kw instanceof Map) for (const [k, v] of kw) juntos.set(k, v);
    const argumentos = Object.fromEntries(
      [...juntos].map(([k, v]) => [k, visible(v)]),
    );
    this.objetivos.push({
      nombre: String(nombre),
      fuentes,
      ...(juntos.size ? { argumentos } : {}),
    });
    return this.nueva(new ObjetoM(`ejecutable ${String(nombre)}`));
  }

  private subdir(nombre: string) {
    if (nombre.split("/").includes(".."))
      throw new Fallo("Subdir contains ..", undefined, true);
    const carpeta = unir(this.carpeta, nombre);
    const archivo = `${carpeta}/meson.build`;
    if (this.visitadas.has(carpeta))
      throw new Fallo(
        `Tried to enter directory "${nombre}", which has already been visited.`,
        undefined,
        true,
      );
    const fuente = this.archivos[archivo];
    if (fuente === undefined) throw new Fallo(`No existe ${archivo}.`);
    this.visitadas.add(carpeta);
    const previo = {
      carpeta: this.carpeta,
      archivo: this.archivo,
      linea: this.linea,
    };
    this.correrArchivo(archivo, carpeta, fuente);
    Object.assign(this, previo);
    this.recorrido.push(previo.archivo);
    return this.nueva(new ObjetoM("nada"));
  }

  private correrArchivo(archivo: string, carpeta: string, fuente: string) {
    this.archivo = archivo;
    this.carpeta = carpeta;
    this.recorrido.push(archivo);
    this.correr(this.analizar(fuente));
  }

  ejecutar(): Traza {
    let error: Traza["error"];
    try {
      this.correrArchivo("meson.build", "", this.archivos["meson.build"] ?? "");
    } catch (x) {
      if (!(x instanceof Fallo || x instanceof Corte)) throw x;
      const mensaje =
        x instanceof Corte
          ? `${x.tipo} solo vale dentro de un foreach.`
          : x.real
            ? `${this.archivo}:${this.linea + 1}:0: ERROR: ${x.message}`
            : x.message;
      if (x instanceof Fallo && x.linea !== undefined) this.linea = x.linea;
      this.errorReal = x instanceof Fallo && x.real;
      error = {
        archivo: this.archivo,
        linea: this.linea,
        mensaje,
      };
      this.anotar(undefined, mensaje);
    }
    const datos = Object.fromEntries(
      [...this.vars].map(([n, c]) => [n, c.dato]),
    );
    return {
      eventos: this.eventos,
      ...(error ? { error } : {}),
      datos,
      textos: Object.fromEntries(
        Object.entries(datos).map(([n, d]) => [n, visible(d)]),
      ),
      objetivos: this.eventos.at(-1)?.objetivos ?? [],
    };
  }
}

export function ejecutar(
  fuente: string | Readonly<Record<string, string>>,
  entorno: Entorno = ENTORNO,
) {
  const arbol = typeof fuente !== "string";
  const archivos = arbol ? fuente : { "meson.build": fuente };
  return new Interprete(archivos, arbol, entorno).ejecutar();
}

const lineas = (...l: string[]) => l.join("\n");

export const FRAGMENTOS = {
  inmutable: lineas("var1 = [1, 2, 3]", "var2 = var1", "var2 += [4]"),
  cadenas: lineas(
    "n = 3",
    "a = 'hay @0@ archivos'.format(n)",
    "b = f'hay @n@ archivos'",
    "c = 'hay @n@ archivos'",
    "ruta = 'include' / 'motor'",
  ),
  bucle: lineas(
    "activos = {'gzip': true, 'bzip': false, 'lz4': true}",
    "fuentes = ['main.cpp']",
    "banderas = []",
    "foreach nombre, usar : activos",
    "  if not usar",
    "    continue",
    "  endif",
    "  fuentes += nombre + '.cpp'",
    "  banderas += f'-DCON_@nombre@'",
    "endforeach",
  ),
  pisar: lineas(
    "banderas = []",
    "foreach nombre : ['gzip', 'lz4']",
    "  banderas = [f'-DCON_@nombre@']",
    "endforeach",
  ),
  carpetas: {
    "meson.build": lineas(
      "subdir('src')",
      "executable('app', 'main.cpp', fuentes)",
    ),
    "src/meson.build": "fuentes = files('motor.cpp', 'tabla.cpp')",
    "main.cpp": "",
    "src/motor.cpp": "",
    "src/tabla.cpp": "",
  },
  cadenaSuelta: {
    "meson.build": lineas(
      "subdir('src')",
      "executable('app', 'main.cpp', fuentes)",
    ),
    "src/meson.build": "fuentes = ['motor.cpp', 'tabla.cpp']",
    "main.cpp": "",
    "src/motor.cpp": "",
    "src/tabla.cpp": "",
  },
  desordenado: {
    "meson.build": lineas(
      "executable('app', 'main.cpp', fuentes)",
      "subdir('src')",
    ),
    "src/meson.build": "fuentes = files('motor.cpp', 'tabla.cpp')",
    "main.cpp": "",
    "src/motor.cpp": "",
    "src/tabla.cpp": "",
  },
} as const;

export const CASOS: readonly {
  id: string;
  fuente: string;
  texto: string;
  pasa?: boolean;
}[] = [
  {
    id: "def",
    fuente: lineas("def agrega(lista):", "  lista += 'x'"),
    texto:
      "Sin funciones, ni recursión, ni while, todo meson.build termina. Falla antes de correr nada: es un error de sintaxis.",
  },
  {
    id: "while",
    fuente: lineas("n = 0", "while n < 3", "  n += 1", "endwhile"),
    texto:
      "Un foreach siempre termina, porque el array es finito y no se puede cambiar mientras se recorre.",
  },
  {
    id: "append",
    fuente: lineas("fuentes = ['a.cpp']", "fuentes.append('b.cpp')"),
    texto:
      "Esta sí arranca: la primera línea corre y la segunda se detiene. El método no existe porque nada cambia un array.",
  },
  {
    id: "comillas",
    fuente: 'nombre = "motor"',
    texto:
      "Las cadenas van con comillas simples: las dobles son un error de sintaxis.",
  },
  {
    id: "condicion",
    fuente: lineas("s = 'hola'", "if s", "  message(s)", "endif"),
    texto: "Una cadena no vale como condición: hay que escribir s != ''.",
  },
  {
    id: "arroba",
    fuente: lineas("n = 2", "bandera = '-D@n@'"),
    pasa: true,
    texto:
      "Este no falla, y por eso es peor: sin la f delante, la arroba y la n quedan literales.",
  },
];

export type Capitulo =
  | "valores"
  | "cadenas"
  | "bucle"
  | "pisar"
  | "carpetas"
  | "prohibido"
  | "doce"
  | "tipos"
  | "metodos"
  | "objetos"
  | "condiciones"
  | "foreach"
  | "llamar"
  | "mensajes"
  | "compresor";

export interface PasoLenguaje {
  texto: string;
  evento: Evento | undefined;
  codigo: readonly string[];
  linea: number | undefined;
  predice?: {
    opciones: readonly string[];
    respuesta: string;
    pista: string;
  };
  real?: boolean;
}

type Fuente = string | Readonly<Record<string, string>>;

const codigoDe = (fuente: Fuente, archivo: string) => {
  const texto = typeof fuente === "string" ? fuente : (fuente[archivo] ?? "");
  return [`# ${archivo}`, ...texto.split("\n")];
};

const pasoDe = (fuente: Fuente, e: Evento, texto: string): PasoLenguaje => ({
  texto,
  evento: e,
  codigo: codigoDe(fuente, e.archivo),
  linea: e.linea + 1,
});

interface Pregunta {
  evento: number;
  texto: string;
  respuesta: (t: Traza) => string;
  otras: readonly string[];
  pista: string;
}

function pelicula(
  fuente: Fuente,
  narrar: (e: Evento, i: number, t: Traza) => string,
  preguntas: readonly Pregunta[] = [],
): PasoLenguaje[] {
  const t = ejecutar(fuente);
  const pasos: PasoLenguaje[] = [];
  t.eventos.forEach((e, i) => {
    const q = preguntas.find((x) => x.evento === i);
    if (q) {
      const respuesta = q.respuesta(t);
      pasos.push({
        texto: q.texto,
        evento: t.eventos[i - 1],
        codigo: codigoDe(fuente, e.archivo),
        linea: e.linea + 1,
        predice: {
          opciones: [...new Set([respuesta, ...q.otras])].sort(),
          respuesta,
          pista: q.pista,
        },
      });
    }
    pasos.push(pasoDe(fuente, e, narrar(e, i, t)));
  });
  return pasos;
}

const texto = (t: Traza, nombre: string) => t.textos[nombre] ?? "";

function guionValores(): PasoLenguaje[] {
  const fuente = FRAGMENTOS.inmutable;
  const pasos = pelicula(
    fuente,
    (_, i, t) =>
      [
        "Cada línea crea o reasigna una variable. Una variable es un nombre que apunta a un valor: var1 apunta a este array.",
        "var2 = var1 no copia nada: un segundo nombre apunta al mismo valor.",
        `Nació un valor nuevo, y var2 apunta a él. var1 sigue en ${texto(t, "var1")}. Ningún objeto cambia: += crea otro y le da ese nombre a la variable.`,
      ][i] ?? "",
    [
      {
        evento: 2,
        texto:
          "var2 += [4] va a correr. En Python los dos nombres verían el 4. ¿Qué valdrá var1 después?",
        respuesta: (t) => texto(t, "var1"),
        otras: ["[1, 2, 3, 4]", "[4]"],
        pista: "Ningún valor cambia. ¿Qué nombre recibe el valor nuevo?",
      },
    ],
  );
  return [
    {
      texto:
        "Un meson.build se ejecuta de arriba abajo, una vez, al configurar. Este intérprete corre estas líneas de verdad.",
      evento: undefined,
      codigo: codigoDe(fuente, "meson.build"),
      linea: undefined,
    },
    ...pasos,
  ];
}

function guionCadenas(): PasoLenguaje[] {
  return pelicula(
    FRAGMENTOS.cadenas,
    (_, i) =>
      [
        "Un entero, para tener algo que insertar.",
        "format reemplaza cada @0@, @1@… por el argumento de esa posición. La marca es la arroba, no llaves.",
        "Con una f delante de la comilla, @n@ es el valor de la variable n. Dentro solo cabe un nombre, no una expresión.",
        "Sin la f es una cadena normal: la arroba y la n se quedan ahí, sin ningún aviso.",
        "/ une rutas: 'include' / 'motor' da include/motor.",
      ][i] ?? "",
    [
      {
        evento: 3,
        texto: "Esta línea es igual a la anterior, sin la f. ¿Qué valdrá c?",
        respuesta: (t) => texto(t, "c"),
        otras: ["'hay 3 archivos'", "error al configurar"],
        pista: "La f es lo que enciende las arrobas.",
      },
    ],
  );
}

function narrarBucle(e: Evento): string {
  const linea = FRAGMENTOS.bucle.split("\n")[e.linea]?.trim() ?? "";
  if (linea.startsWith("foreach"))
    return `Vuelta del bucle: ${e.nota}. Sobre un diccionario hay dos variables, clave y valor.`;
  if (linea.startsWith("if")) return `not usar: ${e.nota}.`;
  if (linea === "continue")
    return "continue salta el resto de esta vuelta. bzip no entra.";
  if (linea.startsWith("fuentes +="))
    return "fuentes apunta a un array nuevo: nombre + '.cpp' se añade sin corchetes.";
  if (linea.startsWith("banderas +="))
    return "banderas también crece. Las dos se crearon fuera del bucle.";
  return "Tres valores de partida: el diccionario y dos arrays que van a crecer.";
}

function guionBucle(): PasoLenguaje[] {
  const t = ejecutar(FRAGMENTOS.bucle);
  const ultima = t.eventos.findLastIndex((e) => e.nota?.includes("'lz4'"));
  return pelicula(FRAGMENTOS.bucle, narrarBucle, [
    {
      evento: ultima,
      texto:
        "Las claves llegan en el orden en que las escribiste, como en Meson 1.12.1 (el manual no lo promete), y queda la última vuelta. ¿Cómo terminará banderas?",
      respuesta: (x) => texto(x, "banderas"),
      otras: ["['-DCON_lz4']", "['-DCON_gzip']"],
      pista: "+= añade a lo que ya había. Antes de esta vuelta ya tenía gzip.",
    },
  ]);
}

function guionPisar(): PasoLenguaje[] {
  return pelicula(
    FRAGMENTOS.pisar,
    (e, i, t) => {
      if (i === 0)
        return "El mismo bucle, con una sola letra menos en la línea de dentro: = en lugar de +=.";
      if (e.nota) return `Vuelta: ${e.nota}.`;
      return i === t.eventos.length - 1
        ? `Queda ${texto(t, "banderas")}. Cada vuelta tiró lo anterior, y no hubo ningún aviso. Es el error más común en este tipo de código.`
        : "banderas apunta a un array de un elemento. El bucle no tiene alcance propio: es la misma variable.";
    },
    [
      {
        evento: 1,
        texto: "Dentro del bucle hay un = normal. ¿Cómo terminará banderas?",
        respuesta: (t) => texto(t, "banderas"),
        otras: ["['-DCON_gzip', '-DCON_lz4']", "[]"],
        pista: "= no añade: hace que el nombre apunte a otro valor.",
      },
    ],
  );
}

function guionCarpetas(): PasoLenguaje[] {
  const bien = FRAGMENTOS.carpetas;
  const t = ejecutar(bien);
  const narrar = (e: Evento, i: number) => {
    if (e.archivo === "src/meson.build")
      return "subdir entró en src/. files convierte las cadenas en objetos que recuerdan su carpeta: fíjate en la etiqueta de cada uno.";
    if (i === 1)
      return "Vuelve a la raíz, justo después de subdir. No es una función con alcance propio: fuentes sigue aquí, como si el texto estuviera ahí mismo.";
    return `executable está en la raíz, y aun así Meson sabe dónde está cada archivo: ${t.objetivos[0]?.fuentes.join(", ")}.`;
  };
  const pasos: PasoLenguaje[] = [
    {
      texto:
        "Dos archivos meson.build. La raíz empieza por subdir('src'), que ejecuta el de esa carpeta.",
      evento: undefined,
      codigo: codigoDe(bien, "meson.build"),
      linea: 1,
    },
    ...pelicula(bien, narrar, [
      {
        evento: 2,
        texto:
          "executable está en la raíz y recibe fuentes. ¿Qué archivo compilará para motor.cpp?",
        respuesta: (x) => x.objetivos[0]!.fuentes[1]!,
        otras: ["motor.cpp"],
        pista: "El objeto guarda de dónde vino.",
      },
    ]),
  ];
  const suelta = ejecutar(FRAGMENTOS.cadenaSuelta);
  pasos.push({
    texto:
      "Ahora src/meson.build usa cadenas sueltas. Una cadena no sabe nada: se interpreta en la carpeta de quien la usa.",
    evento: suelta.eventos.at(-1),
    codigo: codigoDe(FRAGMENTOS.cadenaSuelta, "src/meson.build"),
    linea: 1,
  });
  const desordenado = ejecutar(FRAGMENTOS.desordenado);
  pasos.push({
    texto:
      "El orden importa. Si usas fuentes antes de la línea subdir('src'), es una variable que aún no existe.",
    evento: desordenado.eventos.at(-1),
    codigo: codigoDe(FRAGMENTOS.desordenado, "meson.build"),
    linea: (desordenado.error?.linea ?? 0) + 1,
  });
  return pasos;
}

const FALLA = "Se detiene con un error";
const SIGUE = "Sigue, sin ningún aviso";

function guionProhibido(): PasoLenguaje[] {
  return CASOS.flatMap((c) => {
    const t = ejecutar(c.fuente);
    const final = t.eventos.at(-1)!;
    const codigo = codigoDe(c.fuente, "meson.build");
    const linea = t.error ? t.error.linea + 1 : undefined;
    const paso: PasoLenguaje = {
      texto: c.texto,
      evento: final,
      codigo,
      linea,
    };
    if (c.pasa !== true) return [paso];
    return [
      {
        texto: "Esto en Python haría otra cosa. ¿Qué hace aquí?",
        evento: undefined,
        codigo,
        linea: undefined,
        predice: {
          opciones: [FALLA, SIGUE],
          respuesta: t.error ? FALLA : SIGUE,
          pista: "No todo lo que está mal da error. ¿Es sintaxis válida?",
        },
      },
      paso,
    ];
  });
}

const NOMBRES_DOCE = Array.from(
  { length: 12 },
  (_, i) => `t${String(i + 1).padStart(2, "0")}`,
);

export const DOCE = {
  copiado: NOMBRES_DOCE.map(
    (n, i) =>
      `executable('${n}', '${n}.cpp'${i < 11 ? ", cpp_args: ['-DMODO=2']" : ""})`,
  ).join("\n"),
  bucle: lineas(
    "foreach nombre : [" + NOMBRES_DOCE.map((n) => `'${n}'`).join(", ") + "]",
    "  executable(nombre, nombre + '.cpp', cpp_args: ['-DMODO=2'])",
    "endforeach",
  ),
};

const conBandera = (t: Traza) =>
  t.objetivos.filter((o) => o.argumentos?.["cpp_args"]).length;

function guionDoce(): PasoLenguaje[] {
  const a = ejecutar(DOCE.copiado);
  const b = ejecutar(DOCE.bucle);
  const sin = a.objetivos.find((o) => !o.argumentos)?.nombre ?? "";
  return [
    {
      texto:
        "Doce programas de prueba, escritos uno por uno. Alguien añadió -DMODO=2 a las líneas. Aquí se corre el archivo entero.",
      evento: undefined,
      codigo: codigoDe(DOCE.copiado, "meson.build"),
      linea: 1,
      predice: {
        opciones: ["12", "11", "1"],
        respuesta: String(conBandera(a)),
        pista:
          "Cuenta las líneas que llevan cpp_args. ¿Alguna se quedó sin él?",
      },
    },
    pasoDe(
      DOCE.copiado,
      a.eventos.at(-1)!,
      `${conBandera(a)} de 12. ${sin} se quedó sin la bandera, y nada avisó: copiar y pegar falla en silencio.`,
    ),
    pasoDe(
      DOCE.bucle,
      b.eventos.at(-1)!,
      `Con foreach la bandera se escribe una vez, y la reciben ${conBandera(b)} de 12. Si mañana añades otro argumento, es una sola línea.`,
    ),
  ];
}

const TIPOS = lineas(
  "n = 42",
  "listo = true",
  "nombre = 'motor'",
  "fuentes = ['a.cpp', 'b.cpp']",
  "versiones = {'c': 1, 'cpp': 2}",
);

function guionTipos(): PasoLenguaje[] {
  return pelicula(
    TIPOS,
    (e, i) =>
      [
        "Un entero. Una variable se crea asignándola.",
        "Un booleano: true o false, sin comillas.",
        "Una cadena. Va con comillas simples: las dobles son un error.",
        "Un array: valores entre corchetes, separados por comas.",
        "Un diccionario: pares clave: valor entre llaves, con claves de cadena.",
      ][i] ?? `${e.nota ?? ""}`,
    [
      {
        evento: 4,
        texto:
          "Esta línea tiene llaves, y cada elemento un dos puntos. ¿Qué tipo de valor es?",
        respuesta: (t) => t.eventos[4]!.valores.at(-1)!.tipo,
        otras: ["array", "cadena"],
        pista: "Las claves y los valores van emparejados.",
      },
    ],
  ).map((p, i, todos) =>
    i === todos.length - 1
      ? {
          ...p,
          texto: `${p.texto} Cinco tipos, y la etiqueta de cada caja lo dice.`,
        }
      : p,
  );
}

const METODOS = lineas(
  "partes = 'a b c'.split()",
  "junto = ', '.join(['x', 'y'])",
  "mayus = 'hola'.to_upper()",
  "tiene = 'freebsd'.contains('bsd')",
  "nuevo = 'as'.replace('s', 'r')",
  "fuentes = ['a.cpp', 'b.cpp']",
  "segundo = fuentes[1]",
  "esta = 'a.cpp' in fuentes",
);

function guionMetodos(): PasoLenguaje[] {
  return pelicula(
    METODOS,
    (_, i) =>
      [
        "split parte la cadena en palabras y devuelve un array.",
        "join une los elementos con la cadena sobre la que se llama.",
        "to_upper devuelve otra cadena en mayúsculas. La original no cambia.",
        "contains pregunta si una cadena está dentro de otra.",
        "replace devuelve una cadena nueva con el cambio hecho.",
        "Un array, para indexar.",
        "Se cuenta desde 0: fuentes[1] es el segundo.",
        "in pregunta si algo está dentro de un array.",
      ][i] ?? "",
    [
      {
        evento: 3,
        texto: "'freebsd'.contains('bsd'): ¿qué valor devuelve?",
        respuesta: (t) => texto(t, "tiene"),
        otras: ["false", "'bsd'"],
        pista: "Pregunta si está dentro, no cuál es.",
      },
      {
        evento: 6,
        texto: "fuentes[1]: ¿cuál de los dos es?",
        respuesta: (t) => texto(t, "segundo"),
        otras: ["'a.cpp'", "error"],
        pista: "El primero está en la posición 0.",
      },
    ],
  );
}

const OBJETOS = lineas(
  "exe = executable('app', 'main.cpp')",
  "sistema = host_machine.system()",
  "cpu = host_machine.cpu_family()",
  "cxx = meson.get_compiler('cpp')",
  "compilador = cxx.get_id()",
);

function guionObjetos(): PasoLenguaje[] {
  return pelicula(
    OBJETOS,
    (_, i) =>
      [
        "executable devuelve un objeto ejecutable. No se puede construir a mano: se guarda en una variable y se pasa a otras funciones.",
        "host_machine lo da Meson ya hecho. system() dice dónde correrá el programa: darwin es macOS.",
        "cpu_family() dice el procesador: x86_64, aarch64…",
        "meson es el objeto del proyecto. get_compiler devuelve el objeto del compilador de C++.",
        "get_id() responde gcc, clang o msvc, entre otros. Es el lugar de una bandera que solo existe en un compilador.",
      ][i] ?? "",
    [
      {
        evento: 4,
        texto:
          "En el Mac donde se comprobó esto con Meson 1.12.1, ¿qué responde get_id()?",
        respuesta: (t) => texto(t, "compilador").replaceAll("'", ""),
        otras: ["gcc", "msvc"],
        pista: "Apple distribuye el compilador de LLVM con el nombre c++.",
      },
    ],
  );
}

const CONDICION = lineas(
  "fuentes = ['main.cpp']",
  "if host_machine.system() == 'darwin'",
  "  fuentes += 'mac.cpp'",
  "elif host_machine.system() == 'linux'",
  "  fuentes += 'linux.cpp'",
  "else",
  "  error('sistema sin soporte')",
  "endif",
);

function guionCondiciones(): PasoLenguaje[] {
  const intro: PasoLenguaje = {
    texto:
      "El mismo archivo, en tres máquinas. host_machine.system() decide qué rama corre.",
    evento: undefined,
    codigo: codigoDe(CONDICION, "meson.build"),
    linea: 1,
  };
  const casos = ["darwin", "linux", "windows"].flatMap((sistema) => {
    const t = ejecutar(CONDICION, { ...ENTORNO, sistema });
    const final = t.eventos.at(-1)!;
    const resultado = t.error
      ? "error al configurar"
      : String((t.datos["fuentes"] as readonly string[]).at(-1));
    const linea = t.error ? 7 : final.linea + 1;
    return [
      {
        texto: `En ${sistema}. ¿Qué pasa?`,
        evento: t.eventos[0],
        codigo: codigoDe(CONDICION, "meson.build"),
        linea: 1,
        predice: {
          opciones: ["mac.cpp", "linux.cpp", "error al configurar"],
          respuesta: resultado,
          pista: "Sigue las ramas en orden: la primera cuya condición es true.",
        },
      },
      {
        texto: t.error
          ? "Ninguna rama anterior sirve y entra else: error detiene la configuración. Mejor eso que compilar sin saber qué hay."
          : `Entra la rama de ${sistema}: fuentes termina con ${resultado}.`,
        evento: final,
        codigo: codigoDe(CONDICION, "meson.build"),
        linea,
      } satisfies PasoLenguaje,
    ];
  });
  return [intro, ...casos];
}

const FOREACH = {
  lista: lineas(
    "foreach nombre : ['uno', 'dos', 'tres']",
    "  executable(nombre, nombre + '.cpp')",
    "endforeach",
  ),
  dic: lineas(
    "casos = {'rapido': 'r.cpp', 'lento': 'l.cpp'}",
    "foreach nombre, archivo : casos",
    "  executable(nombre, archivo)",
    "endforeach",
  ),
  corte: lineas(
    "foreach i : range(5)",
    "  if i == 1",
    "    continue",
    "  endif",
    "  if i == 3",
    "    break",
    "  endif",
    "  message(i)",
    "endforeach",
  ),
};

function guionForeach(): PasoLenguaje[] {
  const lista = ejecutar(FOREACH.lista);
  const dic = ejecutar(FOREACH.dic);
  const corte = ejecutar(FOREACH.corte);
  const dicho = (t: Traza) =>
    (t.eventos.at(-1)?.salida ?? [])
      .map((l) => l.replace("Message: ", ""))
      .join(", ");
  return [
    pasoDe(
      FOREACH.lista,
      lista.eventos.at(-1)!,
      "foreach recorre un array y se cierra con endforeach. Tres vueltas, tres programas declarados.",
    ),
    pasoDe(
      FOREACH.dic,
      dic.eventos.at(-1)!,
      "Sobre un diccionario se usan dos variables, clave y valor. Los pares llegan en el orden en que los escribiste, aunque el manual no lo promete: tu código no debe depender de él.",
    ),
    {
      texto:
        "range(5) da los números del 0 al 4. Dentro valen continue, que salta a la vuelta siguiente, y break, que sale. ¿Qué números se imprimen?",
      evento: undefined,
      codigo: codigoDe(FOREACH.corte, "meson.build"),
      linea: 1,
      predice: {
        opciones: [...new Set([dicho(corte), "0, 1, 2", "0, 2, 4"])].sort(),
        respuesta: dicho(corte),
        pista:
          "continue se salta el 1, y break corta en el 3 antes de imprimirlo.",
      },
    },
    pasoDe(
      FOREACH.corte,
      corte.eventos.at(-1)!,
      `Se imprimen ${dicho(corte)}. No hay while: un foreach siempre termina, porque el array es finito.`,
    ),
  ];
}

const LLAMAR = {
  planos: lineas(
    "extra = ['c.cpp']",
    "executable('app', 'main.cpp', ['a.cpp', extra], cpp_args: ['-DMODO=2'])",
  ),
  tabla: lineas(
    "programas = [",
    "  ['leer', 'leer.cpp'],",
    "  ['escribir', 'escribir.cpp'],",
    "]",
    "foreach p : programas",
    "  executable(p[0], p[1], cpp_args: ['-DMODO=2'])",
    "endforeach",
  ),
  kwargs: lineas(
    "comunes = {'install': true, 'cpp_args': ['-DMODO=2']}",
    "executable('leer', 'leer.cpp', kwargs: comunes)",
    "executable('escribir', 'escribir.cpp', kwargs: comunes)",
  ),
};

function guionLlamar(): PasoLenguaje[] {
  const planos = ejecutar(LLAMAR.planos);
  const tabla = ejecutar(LLAMAR.tabla);
  const kw = ejecutar(LLAMAR.kwargs);
  return [
    {
      texto:
        "Una llamada lleva argumentos en orden y con nombre (clave: valor). Aquí, una fuente suelta, un array y otro array dentro. ¿Cuántas fuentes tendrá app?",
      evento: undefined,
      codigo: codigoDe(LLAMAR.planos, "meson.build"),
      linea: 2,
      predice: {
        opciones: ["2", "3", "4"],
        respuesta: String(planos.objetivos[0]!.fuentes.length),
        pista: "Meson aplana los arrays anidados.",
      },
    },
    pasoDe(
      LLAMAR.planos,
      planos.eventos.at(-1)!,
      "Tres: Meson aplana los arrays anidados, así que executable('app', fuentes, extra) no se preocupa por cuántos niveles hay. cpp_args pasa banderas a ese objetivo.",
    ),
    pasoDe(
      LLAMAR.tabla,
      tabla.eventos.at(-1)!,
      "Un array de arrays sirve de tabla: cada fila, un programa. Una línea declara todos, y p[0], p[1] sacan el nombre y el archivo.",
    ),
    pasoDe(
      LLAMAR.kwargs,
      kw.eventos.at(-1)!,
      "Un diccionario agrupa los argumentos con nombre que se repiten, y kwargs los pasa como si estuvieran escritos en cada llamada.",
    ),
  ];
}

const MENSAJES = lineas(
  "banderas = ['-DA', '-DB']",
  "message('banderas:', banderas)",
  "warning('esto es opcional')",
  "assert(banderas.length() == 3, 'faltan banderas')",
  "error('falta algo')",
);

function guionMensajes(): PasoLenguaje[] {
  const t = ejecutar(MENSAJES);
  const e = t.eventos;
  return [
    {
      ...pasoDe(
        MENSAJES,
        e[1]!,
        "message imprime sus argumentos, arrays incluidos. Esto pasa al configurar, una vez, no en cada compilación.",
      ),
      real: true,
    },
    {
      ...pasoDe(
        MENSAJES,
        e[2]!,
        "warning imprime un aviso con el archivo y la línea, y sigue.",
      ),
      real: true,
    },
    {
      texto:
        "assert corta si la condición es falsa. banderas tiene dos elementos y se pide tres. ¿Qué pasa?",
      evento: e[2],
      codigo: codigoDe(MENSAJES, "meson.build"),
      linea: 3,
      predice: {
        opciones: ["Se detiene con un error", "Sigue, sin ningún aviso"],
        respuesta: t.error
          ? "Se detiene con un error"
          : "Sigue, sin ningún aviso",
        pista: "La condición banderas.length() == 3 es falsa.",
      },
      real: true,
    },
    {
      ...pasoDe(
        MENSAJES,
        e.at(-1)!,
        "Se detuvo, y la línea de error() no llegó a correr. error() hace lo mismo cuando la ejecutas: imprime y detiene todo. Son las dos herramientas para depurar sin depurador.",
      ),
      real: true,
    },
  ];
}

const FORMATOS = {
  "meson.build": lineas(
    "subdir('formatos')",
    "fuentes = files('main.cpp')",
    "banderas = []",
    "foreach nombre, usar : formatos",
    "  if usar",
    "    fuentes += files('formatos' / nombre + '.cpp')",
    "    banderas += f'-DCON_@nombre@'",
    "  endif",
    "endforeach",
    "executable('compresor', fuentes, cpp_args: banderas)",
  ),
  "formatos/meson.build":
    "formatos = {'gzip': true, 'bzip': false, 'lz4': true}",
  "main.cpp": "",
  "formatos/gzip.cpp": "",
  "formatos/bzip.cpp": "",
  "formatos/lz4.cpp": "",
};

function guionCompresor(): PasoLenguaje[] {
  const t = ejecutar(FORMATOS);
  const e = t.eventos;
  const trasSubdir = e.findIndex(
    (x) => x.archivo === "meson.build" && x.linea === 0,
  );
  return [
    {
      ...pasoDe(
        FORMATOS,
        e[0]!,
        "La carpeta formatos/ dice cuáles compresores existen. bzip está en false.",
      ),
    },
    pasoDe(
      FORMATOS,
      e[trasSubdir]!,
      "subdir trae la variable formatos a la raíz, como si el texto estuviera ahí mismo.",
    ),
    {
      texto:
        "El bucle recorre los formatos y salta los que están en false. ¿Cómo termina banderas?",
      evento: e[e.length - 2],
      codigo: codigoDe(FORMATOS, "meson.build"),
      linea: 9,
      predice: {
        opciones: [
          ...new Set([
            texto(t, "banderas"),
            "['-DCON_gzip', '-DCON_bzip', '-DCON_lz4']",
            "['-DCON_lz4']",
          ]),
        ].sort(),
        respuesta: texto(t, "banderas"),
        pista: "bzip vale false: if usar no entra.",
      },
    },
    pasoDe(
      FORMATOS,
      e.at(-1)!,
      "Fuentes y banderas llegan juntas al ejecutable. Si mañana alguien añade un formato, añade su archivo y una línea en el diccionario: el bucle no se toca.",
    ),
  ];
}

export function guion(capitulo: Capitulo): PasoLenguaje[] {
  switch (capitulo) {
    case "doce":
      return guionDoce();
    case "tipos":
      return guionTipos();
    case "metodos":
      return guionMetodos();
    case "objetos":
      return guionObjetos();
    case "condiciones":
      return guionCondiciones();
    case "foreach":
      return guionForeach();
    case "llamar":
      return guionLlamar();
    case "mensajes":
      return guionMensajes();
    case "compresor":
      return guionCompresor();
    case "valores":
      return guionValores();
    case "cadenas":
      return guionCadenas();
    case "bucle":
      return guionBucle();
    case "pisar":
      return guionPisar();
    case "carpetas":
      return guionCarpetas();
    case "prohibido":
      return guionProhibido();
  }
}

export const INICIAL = lineas(
  "fuentes = ['main.cpp']",
  "banderas = []",
  "foreach nombre : ['gzip', 'lz4']",
  "  fuentes += nombre + '.cpp'",
  "endforeach",
  "message(fuentes)",
);

export const RETOS = [
  { id: "tres", texto: "Termina con un array de tres elementos usando +=." },
  {
    id: "bucle",
    texto: "Con un foreach, reúne dos banderas que empiecen por -D.",
  },
  { id: "mensaje", texto: "Imprime un valor con message." },
  { id: "error", texto: "Provoca un error del intérprete." },
] as const;

export function retosLogrados(fuente: string, t: Traza): string[] {
  const arrays = Object.values(t.datos).filter((d) =>
    Array.isArray(d),
  ) as (readonly Dato[])[];
  const out: string[] = [];
  if (fuente.includes("+=") && arrays.some((a) => a.length === 3))
    out.push("tres");
  if (
    fuente.includes("foreach") &&
    arrays.some(
      (a) =>
        a.filter((x) => typeof x === "string" && x.startsWith("-D")).length >=
        2,
    )
  )
    out.push("bucle");
  if (t.eventos.at(-1)?.salida.length) out.push("mensaje");
  if (t.error) out.push("error");
  return out;
}
