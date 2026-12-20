import { MemoriaRecursos } from "./cpp-recursos";
import {
  Grabador,
  type FotoMemoria,
  type PasoTraza,
  type Pregunta,
} from "./cpp-traza";

export interface Trabajo {
  reservas: number;
  enteros: number;
  palabras: number;
}
export interface FotoBuffer extends FotoMemoria {
  trabajo: Trabajo;
}
export type PasoBuffer = PasoTraza<FotoBuffer>;

const pregunta = (
  texto: string,
  opciones: Record<string, string>,
  pista: string,
): Pregunta => ({
  pregunta: texto,
  opciones: Object.entries(opciones).map(([id, t]) => ({ id, texto: t })),
  pista,
});

export class MemoriaBuffer extends MemoriaRecursos {
  trabajo: Trabajo = { reservas: 0, enteros: 0, palabras: 0 };

  override foto(): FotoBuffer {
    return { ...super.foto(), trabajo: { ...this.trabajo } };
  }

  private bloqueDe(valores: readonly string[], unidad: string) {
    const id = this.bloqueDeEnteros(valores.length, valores);
    this.bloques.get(id)!.etiqueta = `${valores.length} ${unidad}`;
    return id;
  }
  private valoresDe(nombre: string) {
    const b = this.bloque(this.de(nombre).hacia);
    return (b?.ranuras ?? []).map((r) => this.cosas.get(r)!.valor ?? "");
  }

  buffer(
    nombre: string,
    valores: readonly string[],
    tipo = "Buffer",
    unidad = "enteros",
  ) {
    this.empezar();
    this.crear({
      nombre,
      tipo,
      valor: `n_ = ${valores.length}`,
      estado: "vivo",
      sitio: this.marco().id,
      hacia: this.bloqueDe(valores, unidad),
    });
    return `\`${nombre}\` guarda ${valores.length} enteros en el montón.`;
  }

  copiar(destino: string, origen: string) {
    this.empezar();
    const valores = this.valoresDe(origen);
    const hacia = this.bloqueDe(valores, "enteros");
    this.trabajo.reservas += 1;
    this.trabajo.enteros += valores.length;
    this.crear({
      nombre: destino,
      tipo: "Buffer",
      valor: `n_ = ${valores.length}`,
      estado: "vivo",
      sitio: this.marco().id,
      hacia,
    });
    this.foco = hacia;
    this.salida.push(`copia ${valores.length}`);
    return `Corre la copia: un bloque nuevo y ${valores.length} escrituras.`;
  }

  mover(destino: string, origen: string, vaciar = true) {
    this.empezar();
    const o = this.de(origen);
    const n = this.valoresDe(origen).length;
    this.crear({
      nombre: destino,
      tipo: o.tipo,
      valor: o.valor,
      estado: "vivo",
      sitio: this.marco().id,
      hacia: o.hacia,
    });
    this.trabajo.palabras += vaciar ? 4 : 2;
    if (vaciar) {
      o.hacia = undefined;
      o.valor = "nullptr";
    }
    this.salida.push(`mueve ${n}`);
    return vaciar
      ? "Corre el movimiento: cuatro palabras escritas y ningún entero tocado."
      : "Solo se copiaron los dos campos: dos objetos con el mismo puntero.";
  }

  destruirBuffer(nombre: string) {
    this.empezar();
    const c = this.de(nombre);
    const b = this.bloque(c.hacia);
    this.foco = c.id;
    if (!b) {
      c.estado = "destruido";
      return `Destructor de \`${nombre}\`: \`delete[] nullptr\` no hace nada.`;
    }
    if (b.liberado) {
      c.estado = "destruido";
      return this.caer("doble-liberar");
    }
    c.estado = "destruido";
    c.hacia = undefined;
    this.soltar(b);
    return `Destructor de \`${nombre}\`: \`delete[]\` devuelve el bloque.`;
  }

  asignarMovido(destino: string, origen: string, suelta = true) {
    this.empezar();
    const d = this.de(destino);
    const o = this.de(origen);
    const propio = this.bloque(d.hacia);
    if (suelta && propio) this.soltar(propio);
    else if (propio) this.caer("doble-reservar");
    d.hacia = o.hacia;
    d.valor = o.valor;
    o.hacia = undefined;
    o.valor = "nullptr";
    this.foco = d.id;
    this.trabajo.palabras += 4;
    return suelta
      ? "Suelta lo propio y se queda con lo del otro."
      : "Nadie más apunta al bloque viejo: es una fuga.";
  }

  asignarCopia(destino: string, origen: string) {
    const valores = this.valoresDe(origen);
    this.reasignar(destino, valores);
    this.trabajo.enteros += valores.length;
    this.salida.push(`asigna copia ${valores.length}`);
    return `Corre la asignación por copia: \`${destino}\` suelta lo suyo y escribe ${valores.length} enteros.`;
  }

  soltarPropio(nombre: string) {
    this.empezar();
    this.soltar(this.bloque(this.de(nombre).hacia)!);
    return `\`delete[]\` devuelve el bloque, y \`${nombre}\` sigue guardando su dirección.`;
  }

  moverDentro(destino: string, tipo: string, n: number) {
    this.empezar();
    this.local(destino, tipo, `${n} enteros`);
    this.trabajo.enteros += n;
    return `Corre el movimiento, y escribe ${n} enteros: no había ningún puntero que robar.`;
  }

  frente(nombre: string) {
    this.empezar();
    const c = this.de(nombre);
    this.foco = c.id;
    if (!this.bloque(c.hacia)) {
      this.falloActual = {
        id: "precondicion",
        titulo: "Precondición rota: `front` exige que no esté vacío",
        norma: "[sequence.reqmts]",
      };
      return "Compila y no avisa. Es un error de lógica.";
    }
    return `\`${nombre}.front()\` vale ${this.valoresDe(nombre)[0]}.`;
  }

  reasignar(nombre: string, valores: readonly string[]) {
    this.empezar();
    const c = this.de(nombre);
    const propio = this.bloque(c.hacia);
    if (propio) this.soltar(propio);
    c.hacia = this.bloqueDe(valores, "enteros");
    c.valor = `n_ = ${valores.length}`;
    this.foco = c.id;
    this.trabajo.reservas += 1;
    return `\`${nombre}\` recibe un valor nuevo y vuelve a ser útil.`;
  }
}

export type Capitulo =
  | "robar"
  | "sin-nullptr"
  | "const"
  | "nombre"
  | "origen"
  | "asignar"
  | "archivo"
  | "dentro"
  | "cinco"
  | "copia-primero"
  | "libre";

const nueva = () => new MemoriaBuffer();
type Prog = {
  codigo: readonly string[];
  correr: (m: MemoriaBuffer, g: Grabador<FotoBuffer>) => void;
};

export const PROGRAMAS: Record<Exclude<Capitulo, "libre">, Prog> = {
  robar: {
    codigo: ["Buffer a(3);", "Buffer b = a;", "Buffer c = std::move(a);"],
    correr(m, g) {
      g.paso(0, () => m.buffer("a", ["7", "8", "9"]));
      g.paso(
        1,
        () => m.copiar("b", "a"),
        "`a` es un lvalue: va al constructor de copia. Mira la cuenta de abajo.",
      );
      g.pregunta(2, {
        ...pregunta(
          "`std::move(a)` deja elegir el constructor que roba. ¿Cuántos enteros se copiarán?",
          { "0": "Ninguno", "3": "Los 3" },
          "Si el origen va a desaparecer, solo tiene que cambiar quién apunta al bloque.",
        ),
        acierto:
          "Ninguno. Mover cuesta lo mismo con 3 enteros que con un millón.",
        respuesta: () => String(m.trabajo.enteros - 3),
      });
      g.paso(2, () => m.mover("c", "a"));
      g.paso(
        2,
        () =>
          "`c` se quedó con el bloque y `a` quedó con `nullptr`. Copiar cuesta O(n) y mover O(1): esa diferencia es toda la razón de ser de esto.",
      );
    },
  },
  "sin-nullptr": {
    codigo: [
      "Buffer(Buffer&& otro) noexcept",
      "    : datos_(otro.datos_), n_(otro.n_) {",
      "    // falta: otro.datos_ = nullptr;",
      "}",
      "",
      "Buffer a(3);",
      "Buffer c = std::move(a);",
    ],
    correr(m, g) {
      g.paso(5, () => m.buffer("a", ["7", "8", "9"]));
      g.paso(6, () => m.mover("c", "a", false));
      g.pregunta(6, {
        ...pregunta(
          "`a` sigue vivo, así que su destructor correrá. ¿Qué pasa cuando corran los dos?",
          {
            doble: "`delete[]` del mismo bloque dos veces",
            nada: "Nada: el segundo no encuentra nada",
          },
          "Mira las dos flechas: llegan al mismo bloque.",
        ),
        acierto: "Doble `delete`, el error del tema de RAII.",
        respuesta: () => "doble",
      });
      g.paso(6, () => m.destruirBuffer("c"));
      g.paso(
        6,
        () => m.destruirBuffer("a"),
        "Con `otro.datos_ = nullptr`, el segundo sería `delete[] nullptr`, que no hace nada. Esa línea convierte una copia superficial en una **transferencia**.",
      );
    },
  },
  const: {
    codigo: ["const Buffer a(3);", "Buffer b = std::move(a);"],
    correr(m, g) {
      g.paso(0, () => m.buffer("a", ["7", "8", "9"], "const Buffer"));
      g.pregunta(1, {
        ...pregunta(
          "`std::move(a)` da un `const Buffer&&`. ¿Qué constructor gana?",
          {
            copia: "El de copia",
            mueve: "El de movimiento",
            error: "Ninguno: no compila",
          },
          "El movimiento pide `Buffer&&` sin `const`, porque va a modificar el origen.",
        ),
        acierto: "El de copia. Compila, copia y no hay aviso.",
        respuesta: () =>
          m.foto().salida.at(-1)?.startsWith("copia") ? "copia" : "mueve",
      });
      g.paso(
        1,
        () => m.copiar("b", "a"),
        "`const Buffer&` sí se ata. Marcar `const` algo que quieres mover es la forma más silenciosa de perder el movimiento.",
      );
    },
  },
  nombre: {
    codigo: [
      "void guarda(Buffer&& b) {",
      "    Buffer mio = b;",
      "    Buffer otro = std::move(b);",
      "}",
    ],
    correr(m, g) {
      g.paso(
        0,
        () => {
          m.entrar("guarda()");
          return m.buffer("b", ["7", "8", "9"]);
        },
        "`b` tiene tipo `Buffer&&`. Del tema anterior: el tipo dice a qué se ata, y el nombre es un lvalue.",
      );
      g.pregunta(1, {
        ...pregunta(
          "¿Qué hace `Buffer mio = b;`?",
          { copia: "Copia", mueve: "Mueve" },
          "`b` tiene nombre, y se puede usar otra vez en la línea siguiente.",
        ),
        acierto: "Copia.",
        respuesta: () =>
          m.foto().salida.at(-1)?.startsWith("copia") ? "copia" : "mueve",
      });
      g.paso(1, () => m.copiar("mio", "b"));
      g.paso(
        2,
        () => m.mover("otro", "b"),
        "Solo `std::move` lo convierte, y solo en la línea donde aparece.",
      );
    },
  },
  origen: {
    codigo: [
      "std::vector<int> v{1, 2, 3};",
      "auto w = std::move(v);",
      "",
      "v.size();",
      "int x = v.front();",
      "v = {4, 5};",
      "x = v.front();",
    ],
    correr(m, g) {
      g.paso(0, () => m.buffer("v", ["1", "2", "3"], "std::vector<int>"));
      g.paso(
        1,
        () => m.mover("w", "v"),
        "`v` sigue vivo: su destructor correrá al final del bloque.",
      );
      g.paso(
        3,
        () =>
          "Un objeto de la biblioteca del que se movió queda en un **estado válido pero no especificado**: se puede destruir y asignar, y no sabes qué contiene. Aquí `size()` responde, pero no dice nada útil.",
      );
      g.pregunta(4, {
        ...pregunta(
          "`front` exige que el vector no esté vacío. ¿Qué pasa aquí?",
          {
            error: "Compila, y es un error: no sabes si está vacío",
            nocompila: "No compila: C++ rechaza tocar un objeto movido",
            uno: "Devuelve 1",
          },
          "C++ no impide usar un objeto movido. En Rust, el compilador sí lo rechaza.",
        ),
        acierto:
          "Compila y no avisa. Con libc++ quedó vacío, y eso no se puede convertir en regla.",
        respuesta: () => (m.foto().fallo ? "error" : "uno"),
      });
      g.paso(4, () => m.frente("v"));
      g.paso(5, () => m.reasignar("v", ["4", "5"]));
      g.paso(
        6,
        () => m.frente("v"),
        "Tras asignarle, todo vale otra vez. `bugprone-use-after-move`, de clang-tidy, detecta el caso anterior.",
      );
    },
  },
  dentro: {
    codigo: ["std::array<int, 1000> a{};", "auto b = std::move(a);"],
    correr(m, g) {
      g.paso(
        0,
        () => m.local("a", "std::array<int, 1000>", "1000 enteros"),
        "`std::array<int, 1000>` guarda mil enteros dentro del objeto. Mira la pila: no hay bloque en el montón.",
      );
      g.pregunta(1, {
        ...pregunta(
          "`std::move(a)`. ¿Cuántos enteros se escriben?",
          { "0": "Ninguno", "1000": "Los 1000" },
          "Mover roba un puntero. ¿Hay alguno aquí?",
        ),
        acierto: "Los 1000. Moverlo copia los mil.",
        respuesta: () => String(m.trabajo.enteros),
      });
      g.paso(1, () => m.moverDentro("b", "std::array<int, 1000>", 1000));
      g.paso(
        1,
        () =>
          'Un `int` o un `double`: mover es copiar. Un `std::string` corto cabe en el propio objeto, gracias a la optimización de cadenas pequeñas. Con `"hola"` y Apple clang 21, el destino no conservó la dirección del búfer. Con 100 caracteres, sí conservó el bloque.',
      );
    },
  },
  cinco: {
    codigo: [
      "Buffer a(3);",
      "Buffer b = a;",
      "b = a;",
      "Buffer c = std::move(a);",
      "c = std::move(b);",
      "// fin del bloque",
    ],
    correr(m, g) {
      g.paso(0, () => m.buffer("a", ["7", "8", "9"]));
      g.paso(
        1,
        () => m.copiar("b", "a"),
        "**Constructor de copia**, `T(const T&)`: crea un objeto como copia de otro.",
      );
      g.pregunta(2, {
        ...pregunta(
          "`b = a`, y `b` ya existe. ¿Qué tiene que hacer antes de escribir?",
          {
            soltar: "Soltar el bloque que ya tiene",
            nada: "Nada: es otra construcción",
          },
          "Construir crea un objeto que no existía. `b` ya tiene recursos.",
        ),
        acierto:
          "Soltar el suyo. Asignar reemplaza el contenido de un objeto que existe.",
        respuesta: () =>
          m.foto().monton.some((b) => b.liberado) ? "soltar" : "nada",
      });
      g.paso(
        2,
        () => m.asignarCopia("b", "a"),
        "**Asignación por copia**, `T& operator=(const T&)`: reemplaza un objeto existente por copia.",
      );
      g.paso(
        3,
        () => m.mover("c", "a"),
        "**Constructor de movimiento**, `T(T&&)`: crea un objeto desde un rvalue.",
      );
      g.paso(
        4,
        () => {
          m.asignarMovido("c", "b");
          m.imprimir("asigna mueve 3");
        },
        "**Asignación por movimiento**, `T& operator=(T&&)`: reemplaza un objeto existente desde un rvalue.",
      );
      g.paso(
        5,
        () => {
          m.destruirBuffer("c");
          m.destruirBuffer("b");
          m.destruirBuffer("a");
        },
        "**Destructor**, `~T()`: corre al terminar la vida de cada objeto. Son las cinco.",
      );
    },
  },
  "copia-primero": {
    codigo: [
      "Buffer& operator=(const Buffer& o) {",
      "    Buffer copia(o);        // si falla, *this sigue intacto",
      "    std::swap(datos_, copia.datos_);",
      "    return *this;",
      "}",
      "",
      "// al revés",
      "delete[] datos_;",
      "datos_ = new int[o.n_];    // lanza std::bad_alloc",
    ],
    correr(m, g) {
      g.paso(
        [],
        () => {
          m.buffer("a", ["1", "2"]);
          return m.buffer("b", ["7", "8", "9"]);
        },
        "`a = b`, y supón que reservar falla: `new` lanza `std::bad_alloc`.",
      );
      g.paso(
        1,
        () =>
          "La copia va primero. Se lanza antes de tocar nada: `a` no cambió. El `swap` de después es lo que hace que `copia` libere lo viejo.",
      );
      g.pregunta(7, {
        ...pregunta(
          "Ahora al revés: `delete[]` primero, y la reserva falla. ¿Qué pasa al destruir `a`?",
          {
            doble: "Devuelve dos veces el mismo bloque",
            nada: "Nada: ya no tenía bloque",
          },
          "`datos_` sigue guardando la dirección vieja.",
        ),
        acierto:
          "Dos veces. AddressSanitizer lo reporta como `attempting double-free`.",
        respuesta: () =>
          m.foto().fallo?.id === "doble-liberar" ? "doble" : "nada",
      });
      g.paso(7, () => m.soltarPropio("a"));
      g.paso(
        8,
        () => m.destruirBuffer("a"),
        "La reserva lanza, y `a` se destruye con un puntero colgante.",
      );
    },
  },
  asignar: {
    codigo: [
      "Buffer& operator=(Buffer&& o) noexcept {",
      "    if (this == &o) return *this;",
      "    delete[] datos_;",
      "    datos_ = std::exchange(o.datos_, nullptr);",
      "    n_ = std::exchange(o.n_, 0);",
      "    return *this;",
      "}",
      "",
      "a = std::move(b);",
    ],
    correr(m, g) {
      g.paso(
        [],
        () => {
          m.buffer("a", ["1", "2"]);
          return m.buffer("b", ["7", "8", "9"]);
        },
        "A diferencia del constructor, el destino ya tiene datos.",
      );
      g.pregunta(2, {
        ...pregunta(
          "Si solo robara el puntero, sin `delete[] datos_`, ¿qué le pasa al bloque viejo de `a`?",
          { fuga: "Se pierde: es una fuga", libre: "Lo libera `b`" },
          "¿Quién más apunta a ese bloque?",
        ),
        acierto: "Se pierde. Por eso suelta lo propio antes de robar.",
        respuesta: () => "fuga",
      });
      g.paso([2, 3, 4], () => m.asignarMovido("a", "b"));
      g.paso(
        1,
        () =>
          "Sin esa comparación, `a = std::move(a)` borraría sus propios datos antes de leerlos. Parece absurdo, pero aparece en algoritmos genéricos que intercambian elementos consigo mismos.",
      );
    },
  },
  archivo: {
    codigo: [
      "~Archivo() { if (f_) std::fclose(f_); }",
      "Archivo(Archivo&& o) noexcept",
      "    : f_(std::exchange(o.f_, nullptr)) {}",
      "",
      'Archivo a("registro.txt");',
      "Archivo b = std::move(a);",
    ],
    correr(m, g) {
      g.paso(
        4,
        () => m.buffer("a", ["FILE"], "Archivo", "archivo abierto"),
        "`a` es dueño de un archivo abierto. No se puede copiar: lo prohibiste en RAII.",
      );
      g.paso(
        5,
        () => m.mover("b", "a"),
        "El archivo cambia de manos y sigue teniendo un solo dueño.",
      );
      g.pregunta(0, {
        ...pregunta(
          "`a` quedó con `nullptr`, y `fclose(nullptr)` no es válido. ¿Sirve el `if (f_)` del destructor?",
          { si: "Sí: cubre el objeto movido", no: "No hace falta" },
          "El destructor de `a` corre igual.",
        ),
        acierto:
          "Sí. Con `delete[]` no hacía falta; con `fclose`, pensar en el estado movido es parte de escribir el destructor.",
        respuesta: () => (m.cosa("a").hacia === undefined ? "si" : "no"),
      });
      g.paso(0, () => m.destruirBuffer("b"), "`b` cierra el archivo.");
      g.paso(0, () => m.destruirBuffer("a"), "`a` no tiene nada que cerrar.");
    },
  },
};

export function pasosDe(c: Exclude<Capitulo, "libre">): PasoBuffer[] {
  const m = nueva();
  const g = new Grabador(() => m.foto());
  PROGRAMAS[c].correr(m, g);
  return g.pasos;
}

export type Operacion = "copiar" | "mover" | "front" | "reasignar";

export const OPERACIONES: Record<Operacion, string> = {
  copiar: "Buffer b = a;",
  mover: "Buffer b = std::move(a);",
  front: "a.front();",
  reasignar: "a = Buffer{4, 5};",
};

export class Banco {
  readonly m = nueva();
  readonly codigo = ["Buffer a{7, 8, 9};"];
  readonly logros = new Set<string>();
  private conB = false;
  private movido = false;

  constructor() {
    this.m.buffer("a", ["7", "8", "9"]);
  }
  inicio(texto: string): PasoBuffer {
    return { texto, lineas: [], foto: this.m.foto(), codigo: [...this.codigo] };
  }

  operar(op: Operacion): PasoBuffer {
    const { m } = this;
    let texto: string;
    if ((op === "copiar" || op === "mover") && this.movido)
      return this.inicio("`a` está vacío: dale un valor nuevo antes.");
    if (op === "copiar" || op === "mover") {
      if (this.conB) m.destruirBuffer("b");
      this.conB = true;
      m.cosa("a");
      texto = op === "copiar" ? m.copiar("b", "a") : m.mover("b", "a");
      if (op === "mover") this.movido = true;
      this.logros.add(op);
    } else if (op === "front") {
      texto = m.frente("a");
      if (m.foto().fallo) this.logros.add("rota");
      else if (this.logros.has("reasignado")) this.logros.add("util");
    } else {
      texto = m.reasignar("a", ["4", "5"]);
      this.movido = false;
      if (this.logros.has("mover")) this.logros.add("reasignado");
    }
    this.codigo.push(OPERACIONES[op]);
    return {
      texto,
      lineas: [this.codigo.length - 1],
      foto: m.foto(),
      codigo: [...this.codigo],
    };
  }
}

export const capacidadPara = (actual: number) => Math.max(1, actual * 2);

export function pasadas(n: number) {
  let cap = 0;
  let total = 0;
  for (let size = 0; size < n; size++)
    if (size === cap) {
      total += size;
      cap = capacidadPara(cap);
    }
  return total;
}

export const elige = (seguro: boolean) => (seguro ? "mueve" : "copia");

export interface FotoCrecer extends FotoMemoria {
  copias: number;
  movimientos: number;
}
export type PasoCrecer = PasoTraza<FotoCrecer>;

class MemoriaVector extends MemoriaRecursos {
  copias = 0;
  movimientos = 0;
  private nuevo: string | undefined;

  constructor(private seguro: boolean) {
    super();
    this.crear({
      nombre: "v",
      tipo: "std::vector<Cadena>",
      valor: "size 0",
      estado: "vivo",
      sitio: this.marco().id,
    });
  }
  override foto(): FotoCrecer {
    return {
      ...super.foto(),
      copias: this.copias,
      movimientos: this.movimientos,
    };
  }
  private celdas(id: string | undefined) {
    return (this.bloque(id)?.ranuras ?? []).map((r) => this.cosas.get(r)!);
  }
  get tamano() {
    return this.celdas(this.de("v").hacia).filter((c) => c.estado === "vivo")
      .length;
  }
  get capacidad() {
    return this.celdas(this.de("v").hacia).length;
  }
  private leer() {
    const v = this.de("v");
    v.valor = `size ${this.tamano}`;
  }

  reservarMas() {
    this.empezar();
    const cap = capacidadPara(this.capacidad);
    for (const b of [...this.bloques.values()])
      if (b.liberado) {
        b.ranuras.forEach((r) => this.cosas.delete(r));
        this.bloques.delete(b.id);
      }
    this.nuevo = this.bloqueDeEnteros(cap, []);
    this.bloques.get(this.nuevo)!.etiqueta = `capacidad ${cap}`;
    this.foco = this.nuevo;
    return `No cabe. Reserva un bloque con capacidad ${cap}.`;
  }
  construirNuevo(valor: string, posicion: number) {
    this.empezar();
    const c = this.celdas(this.nuevo)[posicion]!;
    c.valor = valor;
    this.nacerCosa(c);
    return `Construye ${valor} en su sitio del bloque nuevo.`;
  }
  ponerEnHueco(valor: string) {
    this.empezar();
    const c = this.celdas(this.de("v").hacia).find(
      (x) => x.estado === "sin-construir",
    )!;
    c.valor = valor;
    this.nacerCosa(c);
    this.leer();
    return `Queda capacidad: ${valor} se construye en el primer hueco.`;
  }
  pasar(k: number, falla = false) {
    this.empezar();
    const viejo = this.celdas(this.de("v").hacia)[k]!;
    const nuevo = this.celdas(this.nuevo)[k]!;
    if (falla) {
      this.foco = viejo.id;
      this.falloActual = {
        id: "lanza",
        titulo: `Lanza al pasar el elemento ${k}`,
        norma: "[vector.modifiers]",
      };
      return `Pasar el elemento ${k} lanza una excepción.`;
    }
    nuevo.valor = viejo.valor;
    this.nacerCosa(nuevo);
    if (this.seguro) {
      viejo.valor = "∅";
      this.movimientos += 1;
      return `Mueve ${nuevo.valor}: el nuevo se queda con sus caracteres y el viejo queda vacío (∅).`;
    }
    this.copias += 1;
    return `Copia ${nuevo.valor}: reserva y escribe sus caracteres otra vez. El viejo sigue intacto.`;
  }
  cerrar() {
    this.empezar();
    const v = this.de("v");
    const viejo = this.bloque(v.hacia);
    if (viejo) this.soltar(viejo);
    v.hacia = this.nuevo;
    this.foco = this.nuevo;
    this.leer();
    return "Destruye los viejos y devuelve su bloque.";
  }
  anadir(g: Grabador<FotoCrecer>, valor: string, linea: number) {
    const size = this.tamano;
    if (size < this.capacidad) {
      g.paso(linea, () => this.ponerEnHueco(valor));
      return;
    }
    g.paso(linea, () => this.reservarMas());
    g.paso(linea, () => this.construirNuevo(valor, size));
    for (let k = 0; k < size; k++) g.paso(linea, () => this.pasar(k));
    g.paso(linea, () => this.cerrar());
  }
}

export type CapituloCrecer = "rapido" | "lento" | "falla" | "libre";

const LETRAS = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];
const CODIGO_CRECER = (seguro: boolean) => [
  "struct Cadena {",
  "    Cadena(const Cadena&);",
  `    Cadena(Cadena&&)${seguro ? " noexcept" : ""};`,
  "};",
  "",
  "std::vector<Cadena> v;",
  'v.emplace_back("a");   // y así hasta "e"',
];

export const codigoCrecer = (c: CapituloCrecer, seguro = true) =>
  CODIGO_CRECER(c === "lento" ? false : c === "falla" ? false : seguro);

export function pasosCrecer(c: Exclude<CapituloCrecer, "libre">): PasoCrecer[] {
  const seguro = c === "rapido";
  const m = new MemoriaVector(seguro);
  const g = new Grabador(() => m.foto());
  if (c === "falla") {
    const previo = new Grabador(() => m.foto());
    for (const v of LETRAS.slice(0, 4)) m.anadir(previo, v, 6);
    g.paso(
      6,
      () =>
        "Un vector promete que si `push_back` lanza, queda como estaba. Está lleno, con cuatro elementos, y llega el quinto.",
    );
    g.paso(6, () => m.reservarMas());
    g.paso(6, () => m.construirNuevo("e", 4));
    g.paso(6, () => m.pasar(0));
    g.paso(6, () => m.pasar(1));
    g.pregunta(6, {
      ...pregunta(
        "El tercero lanza. Con copias, ¿se puede cumplir la promesa?",
        {
          si: "Sí: el bloque viejo sigue intacto, y se descarta el nuevo",
          no: "No: los primeros ya se vaciaron",
        },
        "Mira el bloque viejo: copiar no lo tocó.",
      ),
      acierto:
        "Sí. Si hubiera movido, los dos primeros ya estarían vacíos, y devolverlos también podría lanzar.",
      respuesta: () => (m.copias > 0 ? "si" : "no"),
    });
    g.paso(6, () => m.pasar(2, true));
    g.paso(
      6,
      () =>
        "Por eso el vector mira el constructor de movimiento antes de usarlo. Solo mueve si está marcado `noexcept`. Si no, y existe copia, **copia**: lo elige `std::move_if_noexcept` (C++11).",
    );
    return g.pasos;
  }
  g.paso(
    5,
    () =>
      "Un vector vacío de `Cadena`. Cada cadena es dueña de sus caracteres.",
  );
  for (const v of LETRAS.slice(0, 2)) m.anadir(g, v, 6);
  g.pregunta(6, {
    ...pregunta(
      seguro
        ? "El vector se llena. Con `noexcept`, ¿cómo pasa los elementos?"
        : "Sin `noexcept`, tu constructor de movimiento existe. ¿Cómo pasa los elementos el vector?",
      { mueve: "Los mueve", copia: "Los copia" },
      seguro
        ? "`noexcept` promete que mover no lanzará."
        : "Si mover pudiera lanzar a mitad de camino, el vector no podría cumplir su promesa.",
    ),
    acierto: seguro
      ? "Los mueve."
      : "Los copia. Nada avisa, y solo se nota en un perfil de rendimiento.",
    respuesta: () => elige(seguro),
  });
  for (const v of LETRAS.slice(2, 5)) m.anadir(g, v, 6);
  return g.pasos;
}

export class BancoVector {
  private m: MemoriaVector;
  private n = 0;
  constructor(readonly seguro: boolean) {
    this.m = new MemoriaVector(seguro);
  }
  get copias() {
    return this.m.copias;
  }
  get movimientos() {
    return this.m.movimientos;
  }
  get capacidad() {
    return this.m.capacidad;
  }
  inicio(texto: string): PasoCrecer {
    return { texto, lineas: [], foto: this.m.foto() };
  }
  push(): PasoCrecer[] {
    const g = new Grabador(() => this.m.foto());
    this.m.anadir(g, LETRAS[this.n % LETRAS.length]!, 6);
    this.n += 1;
    return g.pasos;
  }
}

export type Especial = "D" | "C" | "A" | "M" | "N";
export const ESPECIALES: readonly {
  id: Especial;
  nombre: string;
  forma: string;
}[] = [
  { id: "D", nombre: "Destructor", forma: "~T()" },
  { id: "C", nombre: "Constructor de copia", forma: "T(const T&)" },
  { id: "A", nombre: "Asignación por copia", forma: "operator=(const T&)" },
  { id: "M", nombre: "Constructor de movimiento", forma: "T(T&&)" },
  { id: "N", nombre: "Asignación por movimiento", forma: "operator=(T&&)" },
];

export type Estado =
  "tuya" | "generada" | "en-desuso" | "no-se-genera" | "borrada";

export function generar(
  declaradas: readonly Especial[],
): Record<Especial, Estado> {
  const hay = (x: Especial) => declaradas.includes(x);
  const mueve = hay("M") || hay("N");
  const copia = (propia: Especial, otra: Especial): Estado =>
    hay(propia)
      ? "tuya"
      : mueve
        ? "borrada"
        : hay("D") || hay(otra)
          ? "en-desuso"
          : "generada";
  const movimiento = (propia: Especial): Estado =>
    hay(propia)
      ? "tuya"
      : hay("D") || hay("C") || hay("A") || mueve
        ? "no-se-genera"
        : "generada";
  return {
    D: hay("D") ? "tuya" : "generada",
    C: copia("C", "A"),
    A: copia("A", "C"),
    M: movimiento("M"),
    N: movimiento("N"),
  };
}

export type Hace = "tuya" | "copia" | "mueve" | "no";
const haceCopia = (e: Estado): Hace =>
  e === "tuya" ? "tuya" : e === "borrada" ? "no" : "copia";
const haceMover = (mov: Estado, cop: Estado): Hace =>
  mov === "tuya" ? "tuya" : mov === "generada" ? "mueve" : haceCopia(cop);

export function efectos(declaradas: readonly Especial[]) {
  const g = generar(declaradas);
  return {
    creaL: haceCopia(g.C),
    creaR: haceMover(g.M, g.C),
    asignaL: haceCopia(g.A),
    asignaR: haceMover(g.N, g.A),
  };
}

export interface FotoEspeciales {
  declaradas: readonly Especial[];
  campos?: readonly string[];
  copiable?: boolean;
  movible?: boolean;
}
export type PasoEspeciales = PasoTraza<FotoEspeciales>;
export type CapituloEspeciales = "destructor" | "movimiento" | "cero" | "libre";

export const CAMPOS = {
  "std::string nombre_": { copia: true, mueve: true },
  "std::vector<std::string> correos_": { copia: true, mueve: true },
  "std::unique_ptr<Foto> foto_": { copia: false, mueve: true },
} as const;
export type Campo = keyof typeof CAMPOS;
export const componer = (campos: readonly Campo[]) => ({
  copiable: campos.every((c) => CAMPOS[c].copia),
  movible: campos.every((c) => CAMPOS[c].mueve),
});

const conDeclaradas = (d: readonly Especial[]): FotoEspeciales => ({
  declaradas: d,
});

export function pasosEspeciales(
  c: Exclude<CapituloEspeciales, "libre">,
): PasoEspeciales[] {
  let foto: FotoEspeciales = conDeclaradas([]);
  const g = new Grabador(() => foto);
  const poner = (f: FotoEspeciales, texto: string, linea = 1) =>
    g.paso(linea, () => {
      foto = f;
      return texto;
    });
  if (c === "destructor") {
    poner(
      conDeclaradas([]),
      "Sin declarar nada, el compilador genera las cinco. Mira la columna de la derecha: mover mueve.",
    );
    g.pregunta(2, {
      ...pregunta(
        "Declaras un destructor vacío, `~ConDtor() {}`. ¿Qué hace ahora `T b = std::move(a)`?",
        {
          copia: "Copia, sin decir nada",
          mueve: "Mueve",
          error: "No compila",
        },
        "El movimiento no se genera, y la copia sigue ahí para atar el rvalue.",
      ),
      acierto:
        "Copia. Dos llaves vacías convirtieron cada movimiento en una copia.",
      respuesta: () => efectos(["D"]).creaR,
    });
    poner(
      conDeclaradas(["D"]),
      "Medido con un `std::string` de 100 caracteres: con ese destructor, `b` obtuvo su propio bloque y `a.s` siguió con 100. Sin él, `b` se quedó con el bloque y `a.s` quedó en 0.",
      2,
    );
    poner(
      conDeclaradas(["D", "C"]),
      "Lo mismo si declaras una copia. «En desuso» significa que sigue generándose, pero la norma avisa que puede dejar de hacerlo.",
      2,
    );
  } else if (c === "movimiento") {
    g.pregunta(2, {
      ...pregunta(
        "Declaras un constructor de movimiento. ¿Compila `B y = x;`, con `x` una variable?",
        {
          no: "No: la copia queda borrada",
          si: "Sí: copia",
          mueve: "Sí: mueve",
        },
        "`x` es un lvalue, que no se ata a `B&&`.",
      ),
      acierto: "No compila.",
      respuesta: () => (efectos(["M"]).creaL === "no" ? "no" : "si"),
    });
    poner(
      conDeclaradas(["M"]),
      "Clang dice: call to implicitly-deleted copy constructor of 'B'. Por eso un tipo se vuelve **solo movible** con facilidad, como `std::unique_ptr` o `std::jthread`.",
      2,
    );
    poner(
      conDeclaradas(["N"]),
      "Con la asignación por movimiento pasa lo mismo: también borra la copia, y ni siquiera hay constructor de movimiento.",
      2,
    );
  } else {
    const campos: Campo[] = [];
    g.paso(0, () => {
      foto = conDeclaradas([]);
      return "`Persona` no declara ni una función especial. Cada campo decide lo que la clase puede hacer.";
    });
    for (const k of Object.keys(CAMPOS) as Campo[])
      g.paso(campos.length + 1, () => {
        campos.push(k);
        foto = { declaradas: [], campos: [...campos], ...componer(campos) };
        return CAMPOS[k].copia
          ? `\`${k}\` se copia y se mueve solo.`
          : `\`${k}\` no se copia: la clase tampoco. El compilador dedujo que tiene un dueño.`;
      });
    g.paso(
      3,
      () =>
        "Se destruye sola y se mueve sola. Es la **regla de cero**: una clase que no gestiona un recurso a mano no declara ninguna función especial.",
    );
  }
  return g.pasos;
}

export const CODIGO_ESPECIALES: Record<
  Exclude<CapituloEspeciales, "libre">,
  readonly string[]
> = {
  destructor: [
    "struct ConDtor {",
    "    std::string s;",
    "    ~ConDtor() {}",
    "};",
  ],
  movimiento: [
    "struct B {",
    "    std::string s;",
    "    B(B&&) noexcept = default;",
    "};",
  ],
  cero: [
    "class Persona {",
    "    std::string nombre_;",
    "    std::vector<std::string> correos_;",
    "    std::unique_ptr<Foto> foto_;",
    "};",
  ],
};
