import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { opciones } from "./cpp-mesa";
import { Grabador } from "./cpp-traza";

export type Agregar = "push_back" | "try_push_back" | "unchecked_push_back";

export class EnSitioSim {
  celdas: (string | undefined)[];
  tam = 0;
  vivos = 0;

  constructor(readonly capacidad: number) {
    this.celdas = Array.from({ length: capacidad });
  }

  private construir(v: string) {
    this.celdas[this.tam] = v;
    this.tam += 1;
    this.vivos += 1;
  }

  agregar(
    op: Agregar,
    v: string,
  ): "ok" | "bad_alloc" | "nullopt" | "indefinido" {
    if (this.tam < this.capacidad) {
      this.construir(v);
      return "ok";
    }
    return op === "push_back"
      ? "bad_alloc"
      : op === "try_push_back"
        ? "nullopt"
        : "indefinido";
  }

  pop_back(destruir = true) {
    if (this.tam === 0) return false;
    this.tam -= 1;
    if (destruir) this.vivos -= 1;
    this.celdas[this.tam] = undefined;
    return true;
  }

  destruirTodo() {
    while (this.pop_back());
  }
}

function pintar(
  c: Cinta,
  s: EnSitioSim,
  titulo = "memoria_, dentro del objeto",
) {
  c.tira(
    "m",
    titulo,
    s.celdas.map((v) => v ?? ""),
    true,
  );
  c.pintar(
    "m",
    Object.fromEntries(
      s.celdas.flatMap((v, k) =>
        v === undefined ? [[k, "hueco" as const]] : [],
      ),
    ),
  );
  c.marca("m", "tam", s.tam);
  c.cuenta("tam", s.tam);
  c.cuenta("objetos vivos", s.vivos);
}

const mesa = () => {
  const c = new Cinta();
  return { c, g: new Grabador<FotoCeldas>(() => c.foto()) };
};

const AVISO =
  "**Esto es un modelo del borrador de C++26**: `<inplace_vector>` no existe en Apple clang 21, y este ejemplo no se ejecutó.";

function memoria(): PasoCeldas[] {
  const { c, g } = mesa();
  const codigo = [
    "std::vector<int> v;              // borrador de C++26:",
    "std::inplace_vector<int, 4> w;",
    "v.push_back(7);  v.push_back(2);",
    "w.push_back(7);  w.push_back(2);",
  ];
  g.paso(
    0,
    () => {
      c.tira(
        "v",
        "v, en la pila: un puntero, tamaño y capacidad",
        ["ptr", "2", "4"],
        false,
      );
      c.tira("h", "el montón", [7, 2, "", ""], false);
      c.pintar("h", { 2: "hueco", 3: "hueco" });
      c.marca("v", "ptr", 0);
    },
    "Un manejador de interrupciones no puede pedir memoria al sistema, y `std::vector` la pide en el montón, aunque hagas `reserve`. `std::array` no pide, pero siempre tiene todos sus elementos.",
  );
  g.pregunta(1, {
    pregunta:
      "`std::inplace_vector<int, 4>` guarda entre 0 y 4 elementos, sin montón. ¿Dónde deben estar?",
    opciones: opciones([
      ["dentro", "Dentro del propio objeto"],
      ["fuera", "En un bloque aparte, ya reservado"],
    ]),
    respuesta: () => "dentro",
    pista: "Si no hay montón, no queda otro sitio.",
    acierto: AVISO,
  });
  g.paso(
    1,
    () => {
      c.quitarTira("h");
      const s = new EnSitioSim(4);
      s.agregar("push_back", "7");
      s.agregar("push_back", "2");
      pintar(c, s);
      c.cuentas = c.cuentas.filter((x) => x.nombre === "tam");
    },
    "Los dos valores viven en el propio objeto, y dos lugares siguen sin objeto.",
  );
  g.paso(
    3,
    () => {},
    "Tamaño variable, capacidad máxima `N`. La memoria existe desde que nace el objeto; los objetos, no. En esta Mac, `vector<int>` ocupa 24 bytes, más lo del montón, y la versión a mano con capacidad 4 ocupa 24, sin nada fuera.",
  );
  return g.pasos.map((p) => ({ ...p, codigo }));
}

function anadir(): PasoCeldas[] {
  const { c, g } = mesa();
  const s = new EnSitioSim(2);
  const codigo = [
    "std::inplace_vector<int, 2> w{7, 2};",
    "w.push_back(9);             // lanza std::bad_alloc",
    "auto r = w.try_push_back(9);",
    "w.unchecked_push_back(9);   // tu promesa",
  ];
  g.paso(
    0,
    () => {
      s.agregar("push_back", "7");
      s.agregar("push_back", "2");
      pintar(c, s);
    },
    "Lleno. Hay tres formas de añadir, y se distinguen por lo que pasa si no cabe. Modelo del borrador, sin compilar.",
  );
  g.pregunta(1, {
    pregunta: "`w.push_back(9)` con el contenedor lleno. ¿Qué hace?",
    opciones: opciones([
      ["bad_alloc", "Lanza `std::bad_alloc`"],
      ["nullopt", "Devuelve `nullopt`"],
    ]),
    respuesta: () => s.agregar("push_back", "9"),
    pista: "Es la forma que se parece a la de `vector`: si no puede, lanza.",
    acierto: "La versión a mano hizo lo mismo: `tercero: bad_alloc, tam 2`.",
  });
  g.paso(
    1,
    () => {
      c.salida = ["tercero: bad_alloc, tam 2"];
    },
    "Nada cambió dentro: el tamaño sigue en 2.",
  );
  g.pregunta(2, {
    pregunta: "`w.try_push_back(9)`, sin querer excepciones. ¿Qué hace?",
    opciones: opciones([
      ["nullopt", "Devuelve `nullopt` y no hace nada"],
      ["bad_alloc", "Lanza también"],
    ]),
    respuesta: () => s.agregar("try_push_back", "9"),
    pista: "`nullopt` significa «no hay valor», del tema de `optional`.",
    acierto: "Es la que quieres en un manejador de interrupciones.",
  });
  g.paso(
    3,
    () => {
      s.agregar("unchecked_push_back", "9");
      c.fallo = {
        id: "lleno",
        titulo: "unchecked_push_back con el contenedor lleno",
        norma: "[inplace.vector]",
      };
    },
    "`unchecked_push_back` es tu promesa de que cabe. Si no cabe, comportamiento indefinido.",
  );
  return g.pasos.map((p) => ({ ...p, codigo }));
}

const CLASE = [
  "template <class T, std::size_t N>",
  "class EnSitio {",
  "    alignas(T) std::byte memoria_[N * sizeof(T)];",
  "    std::size_t tam_ = 0;",
  "public:",
  "    T& push_back(T v) {",
  "        if (tam_ == N) throw std::bad_alloc{};",
  "        T* p = std::construct_at(hueco(tam_), std::move(v));",
  "        ++tam_;",
  "        return *p;",
  "    }",
  "    void pop_back() { std::destroy_at(en(--tam_)); }",
  "    ~EnSitio() { while (tam_ > 0) std::destroy_at(en(--tam_)); }",
  "};",
];

function vida(): PasoCeldas[] {
  const { c, g } = mesa();
  const s = new EnSitioSim(2);
  g.paso(
    2,
    () => pintar(c, s),
    "Esto sí compila: la misma idea, a mano, en C++23. `T datos[N]` no sirve: construiría `N` objetos y exigiría un constructor por defecto. Hacen falta bytes crudos. `alignas(T)` pide que empiecen en una dirección válida para un `T`.",
  );
  g.pregunta(7, {
    pregunta: "`push_back` escribe en bytes sin objeto. ¿Puede usar `=`?",
    opciones: opciones([
      ["no", "No: hay que crear el objeto, y `=` supone que ya existe"],
      ["si", "Sí: es lo mismo"],
    ]),
    respuesta: () => "no",
    pista: "Lo viste en objetos y vida: memoria no es lo mismo que objeto.",
    acierto:
      "`std::construct_at(p, valor)` crea un objeto en `p`: ahí empieza su vida.",
  });
  g.paso(
    7,
    () => {
      s.agregar("push_back", "a");
      pintar(c, s);
      c.enfocar("m", 0);
    },
    "Nace el primero. Los bytes de al lado siguen sin objeto.",
  );
  g.paso(
    7,
    () => {
      s.agregar("push_back", "b");
      pintar(c, s);
      c.enfocar("m", 1);
    },
    "Nace el segundo: `tam` dice cuántos objetos hay.",
  );
  g.paso(
    11,
    () => {
      s.pop_back();
      pintar(c, s);
      c.salida = [`tras pop_back: vivos ${s.vivos}`];
    },
    "`std::destroy_at(p)` llama al destructor: ahí termina la vida, y la memoria sigue. `std::launder`, dentro de `en`, le dice al compilador que en esa dirección hay un objeto vivo, aunque el puntero salió de un array de bytes.",
  );
  g.paso(
    12,
    () => {
      s.destruirTodo();
      pintar(c, s);
      c.salida.push(`al salir: vivos ${s.vivos}`);
    },
    "El destructor destruye lo que quedaba. Salida real de `en-sitio.cpp`.",
  );
  return g.pasos.map((p) => ({ ...p, codigo: CLASE }));
}

function errores(): PasoCeldas[] {
  const { c, g } = mesa();
  let s = new EnSitioSim(2);
  g.paso(
    7,
    () => {
      s.agregar("push_back", "a");
      pintar(c, s);
      c.fallo = {
        id: "asignar",
        titulo: "*en(tam_) = v asigna sobre un objeto que no existe",
        norma: "[basic.life]",
      };
    },
    "Tres errores, y los tres son de tiempo de vida. Primero, **asignar en lugar de construir**. Para un `int` parecería funcionar. Para un `std::string` llamaría a su asignación sobre basura.",
  );
  g.pregunta(11, {
    pregunta:
      "Otro error: `pop_back` solo hace `--tam_`. ¿Qué pasa con el objeto?",
    opciones: opciones([
      ["vivo", "Sigue vivo, y nadie lo destruirá"],
      ["muere", "Muere solo"],
    ]),
    respuesta: () => {
      const p = new EnSitioSim(2);
      p.agregar("push_back", "a");
      p.pop_back(false);
      return p.vivos === 1 ? "vivo" : "muere";
    },
    pista: "Un número no llama a ningún destructor.",
    acierto: "Se pierde lo que posea ese objeto.",
  });
  g.paso(
    11,
    () => {
      c.fallo = undefined;
      s = new EnSitioSim(2);
      s.agregar("push_back", "a");
      s.agregar("push_back", "b");
      s.pop_back(false);
      pintar(c, s);
      s.destruirTodo();
      c.salida = ["tras pop_back: vivos 2", `al salir: vivos ${s.vivos}`];
    },
    "Compilado con `-DSIN_DESTRUIR`: al salir queda un objeto vivo. Salida real.",
  );
  g.paso(
    12,
    () => {
      s = new EnSitioSim(2);
      s.agregar("push_back", "a");
      s.agregar("push_back", "b");
      s.pop_back();
      pintar(c, s);
      c.salida = ["tras pop_back: vivos 1", `al salir: vivos ${s.vivos}`];
    },
    "Tercero: **olvidar el destructor**, con `-DSIN_DESTRUCTOR`. Los bytes se liberan solos, pero un array de bytes no sabe que dentro hay objetos.",
  );
  return g.pasos.map((p) => ({ ...p, codigo: CLASE }));
}

export const CAPITULOS_EN_SITIO = { memoria, anadir, vida, errores } as const;
export type CapituloEnSitio = keyof typeof CAPITULOS_EN_SITIO;

export function operarEnSitio(
  s: EnSitioSim,
  op: Agregar | "pop_back",
  v: string,
) {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const logros = new Set<string>();
  const codigo = [op === "pop_back" ? "w.pop_back();" : `w.${op}(${v});`];
  g.paso(0, () => {
    if (op === "pop_back") {
      const hubo = s.pop_back();
      pintar(c, s);
      if (hubo && s.tam === 0) logros.add("vacio");
      return hubo
        ? "`destroy_at`: termina una vida."
        : "Estaba vacío: en el real sería indefinido.";
    }
    const r = s.agregar(op, v);
    pintar(c, s);
    if (r === "indefinido")
      c.fallo = {
        id: "lleno",
        titulo: "unchecked_push_back con el contenedor lleno",
        norma: "[inplace.vector]",
      };
    if (r === "ok" && s.tam === s.capacidad) logros.add("lleno");
    if (r === "bad_alloc" || r === "nullopt") logros.add(r);
    return {
      ok: "`construct_at`: empieza una vida.",
      bad_alloc: "No cabe: lanza `std::bad_alloc`.",
      nullopt: "No cabe: devuelve `nullopt` y no cambia nada.",
      indefinido: "No cabía: es comportamiento indefinido.",
    }[r];
  });
  return { pasos: g.pasos.map((p) => ({ ...p, codigo })), logros };
}
