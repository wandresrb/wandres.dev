import { Memoria } from "./cpp-maquina";
import {
  Grabador,
  type FotoMemoria,
  type PasoTraza,
  type Pregunta,
} from "./cpp-traza";

export type PasoVida = PasoTraza<FotoMemoria>;
export type Capitulo =
  | "roto"
  | "intervalos"
  | "pareja"
  | "duraciones"
  | "alcance"
  | "mitades"
  | "reconstruir"
  | "implicita"
  | "referencia"
  | "colgante"
  | "mudanza"
  | "libre";

const BYTES_USUARIO = 32;
const BYTES_TRAZA = 4;

const pregunta = (
  texto: string,
  opciones: Record<string, string>,
  pista: string,
): Pregunta => ({
  pregunta: texto,
  opciones: Object.entries(opciones).map(([id, t]) => ({ id, texto: t })),
  pista,
});

type Programa = (m: Memoria, g: Grabador<FotoMemoria>) => void;

function nuevo(
  m: Memoria,
  g: Grabador<FotoMemoria>,
  linea: number,
  valor: string,
  nace = "Enseguida llama al constructor. Empieza la vida.",
) {
  g.paso(
    linea,
    () => m.reservar("p", "Traza", BYTES_TRAZA),
    "`new` reserva primero: hay memoria y todavía no hay objeto.",
  );
  g.paso(linea, () => m.construir("p", valor), nace);
}
function borrar(
  m: Memoria,
  g: Grabador<FotoMemoria>,
  linea: number,
  muere = "`delete` llama primero al destructor. Termina la vida.",
) {
  g.paso(linea, () => m.destruir("p"), muere);
  g.paso(
    linea,
    () => m.liberar("p"),
    "Después devuelve la memoria. Terminan los dos intervalos.",
  );
}

export const PROGRAMAS: Record<
  Exclude<Capitulo, "libre">,
  { codigo: readonly string[]; apertura: string; correr: Programa }
> = {
  roto: {
    apertura:
      "Un programa de C recién llegado a C++. La pila ya existe; el montón, la memoria que se pide en marcha, está vacío.",
    codigo: [
      "struct Usuario {",
      "    std::string nombre;",
      "    int edad;",
      "};",
      "",
      "auto* u = static_cast<Usuario*>(",
      "    std::malloc(sizeof(Usuario)));",
      'u->nombre = "Ana";',
    ],
    correr(m, g) {
      g.paso(
        [5, 6],
        () => m.reservar("u", "Usuario", BYTES_USUARIO),
        "`malloc` entrega 32 bytes y `u` guarda su dirección. El `static_cast` solo cambia cómo miras esa dirección: no crea nada.",
      );
      g.pregunta(7, {
        ...pregunta(
          "Antes de verlo: ¿qué hay ahora en esos bytes?",
          {
            cadena: "Una cadena vacía",
            bytes: "Bytes, y ninguna cadena",
            usuario: "Un `Usuario` sin valores",
          },
          "Mira el montón: ¿alguien llamó a un constructor?",
        ),
        acierto:
          "Solo bytes. Nadie llamó a un constructor, así que no hay ningún `Usuario`.",
        respuesta: () =>
          m.fallos.at(-1) === "sin-objeto" ? "bytes" : "cadena",
      });
      g.paso(
        7,
        () => m.usar("u", { escribe: "Ana" }),
        "Asignar a `nombre` lee el puntero interno de la cadena, que nunca existió. Tu programa real no lo detectaría: no es un error que él vea. Aquí lo detecta la escena.",
      );
    },
  },
  intervalos: {
    apertura:
      "`Traza` es una clase de ejemplo que imprime al nacer y al morir. `new` reserva y construye; `delete` destruye y libera. Mira las dos barras: una para la memoria y otra para el objeto.",
    codigo: [
      "Traza* p = new Traza(4);",
      'std::println("{}", p->id);',
      "delete p;",
    ],
    correr(m, g) {
      nuevo(
        m,
        g,
        0,
        "4",
        "Corre el **constructor**, la función que abre la vida y deja los campos con sentido.",
      );
      g.paso(
        1,
        () => m.usar("p", { imprime: true }),
        "Dentro de los dos intervalos todo vale: hay memoria y hay objeto.",
      );
      g.pregunta(2, {
        ...pregunta(
          "Antes de verlo: ¿cuál de las dos barras se corta primero?",
          {
            vida: "La de la vida",
            memoria: "La de la memoria",
            juntas: "Las dos a la vez",
          },
          "El destructor necesita leer el objeto, así que la memoria debe seguir ahí.",
        ),
        acierto: "La vida va siempre dentro de la memoria: se corta primero.",
        respuesta: () => (m.foto().intervalos.vida?.hasta ? "vida" : "memoria"),
      });
      borrar(
        m,
        g,
        2,
        "Corre el **destructor**, que cierra la vida: el de `std::string` libera sus caracteres.",
      );
    },
  },
  pareja: {
    apertura:
      "`new` reservó y construyó. Mira qué pasa si se devuelve con la función de la otra pareja.",
    codigo: ["Traza* p = new Traza(1);", "std::free(p);"],
    correr(m, g) {
      nuevo(m, g, 0, "1");
      g.pregunta(1, {
        ...pregunta(
          "`free` recibe lo que salió de `new`. ¿Corre `~Traza`?",
          { no: "No: nadie lo llama", si: "Sí: el objeto estaba vivo" },
          "`free` viene de C y solo conoce bytes.",
        ),
        acierto:
          "No corre: `free` no sabe qué había ahí. Mira la consola: nunca dice `muere 1`.",
        respuesta: () => (m.foto().salida.includes("muere 1") ? "si" : "no"),
      });
      g.paso(
        1,
        () => m.liberar("p"),
        "Mezclar las parejas es un error aunque a veces parezca funcionar. Aquí la vida se corta sin destructor: la cadena de un `Usuario` se habría quedado sin liberar.",
      );
    },
  },
  duraciones: {
    apertura:
      "`global` nace antes de `main`, y sus bytes están en la zona estática. Sigue la consola a la vez que los objetos.",
    codigo: [
      "Traza global(1);",
      "",
      "void llamada() {",
      "    static Traza fija(2);",
      "    Traza local(3);",
      '    std::println("cuerpo de llamada");',
      "}",
      "",
      "int main() {",
      '    std::println("empieza main");',
      "    llamada();",
      "    llamada();",
      "    Traza* p = new Traza(4);",
      '    std::println("antes de delete");',
      "    delete p;",
      '    std::println("termina main");',
      "}",
    ],
    correr(m, g) {
      g.paso(
        0,
        () => m.estatica("global", "Traza", "1"),
        "Duración **estática**: una global vive desde el arranque hasta el final del programa.",
      );
      g.paso(9, () => m.imprimir("empieza main"));
      g.paso(10, () => m.entrar("llamada()"));
      g.paso(
        3,
        () => m.estatica("fija", "Traza", "2"),
        "`fija` también es estática, por llevar `static` en una función: nace la primera vez que la ejecución pasa por aquí.",
      );
      g.paso(
        4,
        () => m.local("local", "Traza", "3", true),
        "Duración **automática**: una variable local vive desde su declaración hasta el final de su bloque.",
      );
      g.paso(5, () => m.imprimir("cuerpo de llamada"));
      g.paso(
        6,
        () => m.salir(),
        "`local` muere con la llamada. `fija` sigue viva, aunque su nombre ya no se vea desde fuera.",
      );
      g.pregunta(11, {
        ...pregunta(
          "Segunda llamada. ¿Qué pasa con `fija`?",
          { sigue: "Es la misma: no vuelve a nacer", nace: "Nace otra vez" },
          "Mira la zona estática: `fija` no se fue a ningún lado.",
        ),
        acierto:
          "`fija` ya vive, así que su línea no hace nada la segunda vez.",
        respuesta: () => (m.foto().estaticos.length === 2 ? "sigue" : "nace"),
      });
      g.paso(11, () => m.entrar("llamada()"));
      g.paso(
        4,
        () => m.local("local", "Traza", "3", true),
        "Otra vida: es otro objeto que sale de la misma línea.",
      );
      g.paso(5, () => m.imprimir("cuerpo de llamada"));
      g.paso(6, () => m.salir());
      nuevo(
        m,
        g,
        12,
        "4",
        "Duración **dinámica**: de este `new` al `delete` que le corresponda.",
      );
      g.paso(13, () => m.imprimir("antes de delete"));
      borrar(m, g, 14);
      g.paso(15, () => m.imprimir("termina main"));
      g.paso(
        16,
        () => m.finDePrograma(),
        "Lo estático muere al revés de como nació. Falta la cuarta duración, **de hilo**: lo marcado `thread_local` vive desde el arranque del hilo, o su primer uso, hasta el final del hilo.",
      );
    },
  },
  alcance: {
    apertura:
      "El **alcance** es dónde se puede usar un nombre. La vida es cuánto dura el objeto. Mira cómo se separan.",
    codigo: [
      "const std::string& a() {",
      '    static std::string s = "x";',
      "    return s;",
      "}",
      "",
      "const std::string& n = a();",
      'std::println("{}", n);',
    ],
    correr(m, g) {
      g.paso(5, () => m.entrar("a()"));
      g.paso(
        1,
        () => m.estatica("s", "std::string", '"x"'),
        "`s` es `static`: sus bytes están en la zona estática, fuera de la llamada.",
      );
      g.paso(2, () => m.referencia("n", "const string&", "s", true));
      g.pregunta(3, {
        ...pregunta(
          "`a` termina y el nombre `s` deja de verse. ¿Qué nombra `n`?",
          {
            vive: "A `s`, que sigue viva",
            cuelga: "A nada: queda colgante",
          },
          "Mira en qué zona está `s`.",
        ),
        acierto:
          "A `s`. Se acabó el alcance del nombre, no la vida del objeto.",
        respuesta: () => (m.estadoDe("n") === "vivo" ? "vive" : "cuelga"),
      });
      g.paso(3, () => m.salir(), "`a` terminó. `s` sigue en la zona estática.");
      g.paso(
        6,
        () => m.usar("n"),
        "Otra cosa que aporta `static`: desde C++11, si varios hilos llegan a la vez a una estática local, la norma garantiza que uno solo la construye.",
      );
    },
  },
  mitades: {
    apertura:
      "Las mismas dos mitades de `new`, ahora una en cada línea. Sigue las dos barras.",
    codigo: [
      "auto* p = static_cast<Traza*>(",
      "    std::malloc(sizeof(Traza)));",
      "std::construct_at(p, 7);",
      'std::println("{}", p->id);',
      "std::destroy_at(p);",
      "std::free(p);",
    ],
    correr(m, g) {
      g.paso([0, 1], () => m.reservar("p", "Traza", BYTES_TRAZA));
      g.pregunta(2, {
        ...pregunta(
          "¿En qué línea empieza la vida del objeto?",
          {
            malloc: "En `malloc`",
            construct: "En `construct_at`",
            uso: "En el primer uso",
          },
          "La vida empieza cuando corre el constructor.",
        ),
        acierto: "En `construct_at`: es lo que llama al constructor.",
        respuesta: () => (m.foto().intervalos.vida ? "construct" : "malloc"),
      });
      g.paso(
        2,
        () => m.construir("p", "7"),
        "`std::construct_at` (C++20, en `<memory>`) llama al constructor sobre esa dirección. Aquí empieza la vida.",
      );
      g.paso(3, () => m.usar("p", { imprime: true }));
      g.paso(
        4,
        () => m.destruir("p"),
        "`std::destroy_at` (C++17) llama al destructor. La vida termina y la memoria sigue ahí, lista para otro objeto.",
      );
      g.pregunta(5, {
        ...pregunta(
          "`free` devuelve la memoria. ¿Llama al destructor?",
          { no: "No: solo devuelve bytes", si: "Sí: por eso va al final" },
          "`free` es de C: no sabe qué tipos había en esos bytes.",
        ),
        acierto:
          "No. `malloc` y `free` no tocan constructores ni destructores.",
        respuesta: () => "no",
      });
      g.paso(
        5,
        () => m.liberar("p"),
        "La forma clásica de construir es **placement new**, `new (direccion) Tipo(args)`: un `new` que no reserva nada.",
      );
    },
  },
  reconstruir: {
    apertura:
      "Da igual de dónde vengan los bytes: aquí son de `malloc`, y con un array pasa lo mismo. Nadie lleva la cuenta por ti.",
    codigo: [
      "auto* p = static_cast<Traza*>(",
      "    std::malloc(sizeof(Traza)));",
      "std::construct_at(p, 6);",
      "std::construct_at(p, 7);",
      "std::destroy_at(p);",
      "std::destroy_at(p);",
    ],
    correr(m, g) {
      g.paso([0, 1], () => m.reservar("p", "Traza", BYTES_TRAZA));
      g.paso(2, () => m.construir("p", "6"));
      g.pregunta(3, {
        ...pregunta(
          "Ya hay un objeto ahí, y construyes otro encima. ¿Corre `~Traza` del 6?",
          { no: "No: se pierde", si: "Sí: `construct_at` lo limpia" },
          "`construct_at` solo llama a un constructor.",
        ),
        acierto:
          "No. Lo que tenía el primer objeto se pierde: su destructor nunca corre.",
        respuesta: () => (m.foto().salida.includes("muere 6") ? "si" : "no"),
      });
      g.paso(3, () => m.construir("p", "7"));
      g.paso(4, () => m.destruir("p"));
      g.paso(5, () => m.destruir("p"));
    },
  },
  implicita: {
    apertura:
      "Dos `malloc` iguales. Uno guarda un `struct` de enteros y otro un `Usuario`, con su `std::string`.",
    codigo: [
      "struct Par { int a; int b; };",
      "",
      "auto* p = static_cast<Par*>(std::malloc(sizeof(Par)));",
      "p->a = 1;",
      "",
      "auto* u = static_cast<Usuario*>(std::malloc(sizeof(Usuario)));",
      'u->nombre = "Ana";',
    ],
    correr(m, g) {
      g.paso(2, () => m.reservar("p", "Par", 8));
      g.paso(
        2,
        () => m.construir("p", "sin valor"),
        "`Par` empieza a existir aquí, sin constructor. Sus campos son tipos simples: enteros, punteros o `struct` de eso. Se llaman de **vida implícita**, desde C++20.",
      );
      g.paso(3, () => m.usar("p", { escribe: "a = 1" }));
      g.paso(5, () => m.reservar("u", "Usuario", BYTES_USUARIO));
      g.pregunta(6, {
        ...pregunta(
          "¿Este `malloc` también crea el `Usuario`?",
          {
            no: "No: su `std::string` necesita constructor",
            si: "Sí: es igual que `Par`",
          },
          "`std::string` no es de vida implícita.",
        ),
        acierto:
          "No. Aunque el `struct` empezara a existir, su cadena no: alguien tiene que construirla.",
        respuesta: () => (m.estadoDe("u") === "vivo" ? "si" : "no"),
      });
      g.paso(
        6,
        () => m.usar("u", { escribe: "Ana" }),
        "C++23 añade `std::start_lifetime_as`, para decir «en estos bytes ya hay un objeto» cuando llegan de la red o de un archivo. GCC lo tiene desde la versión 16 y la tabla oficial de Clang lo marca como no implementado: no lo usarás en los ejercicios.",
      );
    },
  },
  referencia: {
    apertura: "Un entero y dos maneras de llegar a él.",
    codigo: [
      "int edad = 30;",
      "int& otra = edad;",
      "otra = 31;",
      "int* p = &edad;",
    ],
    correr(m, g) {
      g.paso(0, () => m.local("edad", "int", "30"));
      g.paso(
        1,
        () => m.referencia("otra", "int&", "edad"),
        "`otra` no guarda un valor propio: es otro nombre para `edad`.",
      );
      g.pregunta(2, {
        ...pregunta(
          "`otra = 31`. ¿Qué vale `edad` después?",
          { "31": "31", "30": "30" },
          "Solo hay un entero en la pila.",
        ),
        acierto: "31. Solo hay un entero, con dos nombres.",
        respuesta: () => m.foto().pila[0]!.cajas[0]!.valor!,
      });
      g.paso(
        2,
        () => m.usar("otra", { escribe: "31" }),
        "Esto no vuelve a atar nada: asigna. Lo que le haces a `otra` se lo haces a `edad`.",
      );
      g.paso(3, () => m.puntero("p", "int*", "edad"));
    },
  },
  colgante: {
    apertura: "Una función devuelve una referencia a su propia variable local.",
    codigo: [
      "const std::string& nombre() {",
      '    std::string s = "Ana";',
      "    return s;",
      "}",
      "",
      "const std::string& n = nombre();",
      'std::println("{}", n);',
    ],
    correr(m, g) {
      g.paso(5, () => m.entrar("nombre()"));
      g.paso(1, () => m.local("s", "std::string", '"Ana"'));
      g.paso(
        2,
        () => m.referencia("n", "const string&", "s", true),
        "`return s` ata `n` a la `s` de la función. Todavía vive.",
      );
      g.pregunta(3, {
        ...pregunta(
          "Al salir de la función, ¿qué le pasa a `s`?",
          { muere: "Muere: es local", vive: "`n` la mantiene viva" },
          "`s` acaba con su bloque, la señale quien la señale.",
        ),
        acierto:
          "Muere. Ninguna referencia alarga la vida de un local devuelto.",
        respuesta: () =>
          m.estadoDe("n") === "local-muerto" ? "muere" : "vive",
      });
      g.paso(
        3,
        () => m.salir(),
        "`nombre` terminó y `n` sigue señalando ese sitio: quedó **colgante**.",
      );
      g.paso(
        6,
        () => m.usar("n"),
        "Lo arreglas devolviendo por valor, `std::string nombre()`: el valor sale de la función. Si `s` fuera `static`, también viviría. Clang avisa con `-Wreturn-stack-address`, porque lo ve dentro de una función, pero no siempre puede verlo.",
      );
    },
  },
  mudanza: {
    apertura:
      "`primero` nombra un elemento del vector. Mira qué pasa cuando el vector se queda sin sitio.",
    codigo: [
      "std::vector<int> v = {1, 2, 3};",
      "int& primero = v[0];",
      "v.push_back(4);",
      "primero = 9;",
    ],
    correr(m, g) {
      g.paso(0, () => m.vector("v", [1, 2, 3]));
      g.paso(
        1,
        () => m.referencia("primero", "int&", "v[0]"),
        "`primero` se ata al entero del primer lugar de ese bloque.",
      );
      g.pregunta(2, {
        ...pregunta(
          "No queda capacidad. Después de `push_back`, ¿a quién nombra `primero`?",
          {
            nuevo: "Al nuevo `v[0]`",
            viejo: "Al `int` viejo, que ya no existe",
          },
          "El vector no sabe quién lo apunta.",
        ),
        acierto:
          "Al viejo. El vector muda sus elementos y no puede avisar a nadie.",
        respuesta: () => (m.estadoDe("primero") === "vivo" ? "nuevo" : "viejo"),
      });
      g.paso(2, () => m.push("v", 4));
      g.paso(
        2,
        () => m.soltarViejo("v"),
        "El vector sigue vivo, y el objeto que nombraba `primero` no.",
      );
      g.paso(
        3,
        () => m.usar("primero", { escribe: "9" }),
        "Antes de guardar una referencia o un puntero, la pregunta es siempre la misma: **¿quién hace que ese objeto siga vivo hasta que yo termine?**",
      );
    },
  },
};

export function pasosDe(capitulo: Exclude<Capitulo, "libre">) {
  const p = PROGRAMAS[capitulo];
  const m = new Memoria();
  const g = new Grabador(() => m.foto());
  g.paso([], () => p.apertura);
  p.correr(m, g);
  return g.pasos;
}

export const OPERACIONES = {
  reservar: "p = static_cast<Traza*>(std::malloc(sizeof(Traza)));",
  construir: "std::construct_at(p, 7);",
  usar: 'std::println("{}", p->id);',
  atar: "Traza& r = *p;",
  "usar-r": 'std::println("{}", r.id);',
  destruir: "std::destroy_at(p);",
  liberar: "std::free(p);",
} as const;
export type Operacion = keyof typeof OPERACIONES;

export class Banco {
  readonly memoria = new Memoria();
  readonly codigo: string[] = ["Traza* p = nullptr;"];
  private atada = false;

  constructor() {
    this.memoria.puntero("p", "Traza*");
  }

  inicio(texto: string): PasoVida {
    return {
      texto,
      lineas: [],
      foto: this.memoria.foto(),
      codigo: [...this.codigo],
    };
  }

  operar(op: Operacion): PasoVida {
    const m = this.memoria;
    const acciones: Record<Operacion, () => string | undefined> = {
      reservar: () => m.reservar("p", "Traza", BYTES_TRAZA),
      construir: () => m.construir("p", "7"),
      usar: () => m.usar("p", { imprime: true }),
      atar: () => {
        if (m.estadoDe("p") !== "vivo") return undefined;
        this.atada = true;
        return m.referencia("r", "Traza&", "*p");
      },
      "usar-r": () => (this.atada ? m.usar("r", { imprime: true }) : undefined),
      destruir: () => m.destruir("p"),
      liberar: () => m.liberar("p"),
    };
    const texto = acciones[op]();
    if (texto === undefined)
      return this.inicio(
        "Una referencia se ata a un objeto vivo, y ahora no lo hay.",
      );
    this.codigo.push(OPERACIONES[op]);
    return {
      texto,
      lineas: [this.codigo.length - 1],
      foto: m.foto(),
      codigo: [...this.codigo],
    };
  }
}
