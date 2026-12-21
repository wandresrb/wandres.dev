import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export const REDES = [
  "avisos",
  "analisis",
  "asan",
  "ubsan",
  "tsan",
  "leaks",
] as const;
export type Red = (typeof REDES)[number];

export const NOMBRE_RED: Record<Red, string> = {
  avisos: "Avisos del compilador",
  analisis: "clang --analyze",
  asan: "ASan",
  ubsan: "UBSan",
  tsan: "TSan",
  leaks: "leaks --atExit",
};

export const FALLOS = {
  sinvalor: "variable sin valor en un camino",
  vista: "string_view de un temporal",
  liberar: "leer memoria ya liberada",
  limites: "leer más allá de un bloque",
  desborda: "desbordar un int",
  carrera: "dos hilos sin sincronizar",
  fuga: "memoria que nadie libera",
} as const;
export type Fallo = keyof typeof FALLOS;

export const MATRIZ: Record<Fallo, readonly Red[]> = {
  sinvalor: ["avisos", "analisis"],
  vista: ["avisos", "asan"],
  liberar: ["asan"],
  limites: ["asan"],
  desborda: ["ubsan"],
  carrera: ["tsan"],
  fuga: ["analisis", "leaks"],
};

export const ve = (f: Fallo, r: Red) => MATRIZ[f].includes(r);

export const INFORME = [
  "ERROR: AddressSanitizer: heap-use-after-free on address 0x6020000009f0",
  "READ of size 4 at 0x6020000009f0 thread T0",
  "    #8 0x0001023d8b40 in main main.cpp:8",
  "0x6020000009f0 is located 0 bytes inside of 12-byte region",
  "freed by thread T0 here:",
  "    #11 0x0001023d8b08 in main main.cpp:7",
  "previously allocated by thread T0 here:",
  "    #10 0x0001023d8abc in main main.cpp:5",
];

const MAIN = [
  "#include <print>",
  "#include <vector>",
  "",
  "int main() {",
  "    std::vector<int> v{1, 2, 3};",
  "    int* p = &v[0];",
  "    v.push_back(4);",
  '    std::println("{}", *p);',
  "}",
];

function silencio(): Capitulo {
  const m = new Mesa([["pasa", "Sin herramientas"]]);
  m.g.paso(
    6,
    () => {
      m.poner("pasa", {
        id: "c",
        titulo: "-Wall -Wextra -Wconversion",
        lineas: ["ningún aviso"],
        estado: "nueva",
      });
    },
    "`push_back` puede mudar el vector a otro bloque, como en el tema de contenedores. Compilado con todos estos avisos, no sale ninguno.",
  );
  m.g.pregunta(7, {
    pregunta: "Corres el programa. Lee memoria liberada. ¿Qué pasa?",
    opciones: opciones([
      ["cae", "Se cae con un error"],
      ["nada", "Imprime algo y termina bien"],
    ]),
    respuesta: () => "nada",
    pista: "Un error de C++ rara vez se anuncia.",
    acierto:
      "Un número que parece razonable y un programa que dice que todo fue bien.",
  });
  m.g.paso(
    7,
    () => {
      m.salida = ["2", "código de salida 0"];
    },
    "Es la salida real en esta Mac. Comportamiento indefinido: otro compilador puede hacer otra cosa. El fallo aparece tres semanas después, o cuando un atacante lo busca.",
  );
  return m.capitulo(MAIN);
}

function informe(): Capitulo {
  const m = new Mesa([
    ["que", "Qué pasó"],
    ["donde", "Dónde"],
  ]);
  const codigo = [
    ...MAIN,
    "",
    "// clang++ -std=c++23 -g -fsanitize=address main.cpp",
  ];
  m.salida = [];
  const linea = (k: number) => {
    m.salida = [...m.salida!, INFORME[k]!];
  };
  m.g.paso(
    10,
    () => {
      linea(0);
      m.poner("que", {
        id: "e",
        titulo: "heap-use-after-free",
        lineas: ["uso tras liberar, en el montón"],
        estado: "error",
      });
    },
    "Una bandera más, `-fsanitize=address`, y el programa se detiene aquí. Es el informe real, recortado: la primera línea dice qué pasó.",
  );
  m.g.pregunta(7, {
    pregunta:
      "`READ of size 4`, y en la pila, `main.cpp:8`. ¿Qué línea hizo la lectura mala?",
    opciones: opciones([
      ["l8", "La del `println`: la que lee `*p`"],
      ["l7", "La del `push_back`"],
    ]),
    respuesta: () => (INFORME[2]!.endsWith("main.cpp:8") ? "l8" : "l7"),
    pista: "`READ` es el acceso, y la pila dice desde dónde se hizo.",
    acierto: "Es la línea donde se notó, no la del error de lógica.",
  });
  m.g.paso(
    7,
    () => {
      linea(1);
      linea(2);
      m.poner("donde", {
        id: "lee",
        titulo: "se leyó en main.cpp:8",
        lineas: ["4 bytes"],
        estado: "nueva",
      });
    },
    "Lee las líneas `#N` de la pila buscando tu archivo: las demás son de la biblioteca.",
  );
  m.g.paso(
    4,
    () => {
      linea(3);
      m.poner("que", {
        id: "b",
        titulo: "bloque de 12 bytes",
        lineas: ["0 bytes dentro de él"],
        estado: "nueva",
      });
    },
    "`located 0 bytes inside of 12-byte region`: `p` apuntaba al principio del bloque de tres `int`.",
  );
  m.g.paso(
    6,
    () => {
      linea(4);
      linea(5);
      m.poner("donde", {
        id: "libera",
        titulo: "se liberó en main.cpp:7",
        lineas: ["el push_back"],
        estado: "nueva",
      });
    },
    "Quién lo liberó: esta es la causa.",
  );
  m.g.paso(
    4,
    () => {
      linea(6);
      linea(7);
      m.poner("donde", {
        id: "reserva",
        titulo: "se reservó en main.cpp:5",
        lineas: ["el vector"],
        estado: "nueva",
      });
    },
    "Quién lo reservó. La salida se recortó: dice qué pasó, dónde se leyó, qué bloque era, quién lo liberó y quién lo reservó.",
  );
  return m.capitulo(codigo);
}

const MOMENTOS = [
  ["compila", "Al compilar"],
  ["analiza", "Sin correr"],
  ["corre", "Al correr"],
  ["produce", "En producción"],
] as const;

function redes(): Capitulo {
  const m = new Mesa(MOMENTOS);
  const codigo = [
    "-Wall -Wextra -Wconversion -Werror",
    "clang --analyze   ·   clang-tidy",
    "-fsanitize=address,undefined",
    "biblioteca endurecida",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("compila", {
        id: "w",
        titulo: "Avisos",
        lineas: ["patrones locales"],
        estado: "nueva",
      });
    },
    "Los errores se atrapan en momentos distintos, y cada momento ve cosas distintas. Las redes no compiten: se apilan. Los **avisos** son gratis: enciende los que tu equipo pueda sostener, con `-Werror` en la integración continua.",
  );
  m.g.pregunta(0, {
    pregunta:
      "`-Wall` encontró la variable sin valor. ¿Encontró el `push_back` del principio?",
    opciones: opciones([
      ["no", "No: no sabe cuándo se muda el vector"],
      ["si", "Sí"],
    ]),
    respuesta: () => (ve("liberar", "avisos") ? "si" : "no"),
    pista: "Lo probaste al principio: salió limpio.",
    acierto: "Eso depende de lo que pase al correr.",
  });
  m.g.paso(
    1,
    () => {
      m.poner("analiza", {
        id: "a",
        titulo: "Análisis estático",
        lineas: ["caminos, sin ejecutar"],
        estado: "nueva",
      });
    },
    "`clang --analyze` recorre caminos sin ejecutar el programa. clang-tidy añade reglas de estilo y de errores conocidos, como `bugprone-use-after-move`; en esta máquina no viene con las herramientas de Apple.",
  );
  m.g.paso(
    2,
    () => {
      m.poner("corre", {
        id: "s",
        titulo: "Sanitizadores",
        lineas: ["el error exacto, si corre"],
        estado: "gana",
      });
    },
    "Un **sanitizador** es una instrumentación: el compilador añade código al tuyo, y una biblioteca vigila en ejecución. Ve el error exacto, pero nada de lo que no se ejecutó.",
  );
  m.g.paso(
    3,
    () => {
      m.poner("produce", {
        id: "h",
        titulo: "Endurecimiento",
        lineas: ["la biblioteca, comprobada"],
        estado: "nueva",
      });
    },
    "El **endurecimiento** comprueba violaciones concretas de la biblioteca en producción. Tiene su propio tema: **contratos y seguridad**.",
  );
  return m.capitulo(codigo);
}

function familia(): Capitulo {
  const m = new Mesa([
    ["una", "Compilación 1"],
    ["otra", "Compilación 2"],
    ["no", "No aquí"],
  ]);
  const codigo = [
    "clang++ -fsanitize=address,undefined main.cpp   # juntos",
    "clang++ -fsanitize=thread main.cpp              # aparte",
    "clang++ -fsanitize=address,thread main.cpp      # error",
    "clang++ -fsanitize=memory main.cpp              # error aquí",
  ];
  m.g.paso(
    0,
    () => {
      m.poner("una", {
        id: "asan",
        titulo: "ASan",
        lineas: ["límites, uso tras liberar", "unas 2 veces, según Clang"],
        estado: "nueva",
      });
    },
    "**ASan** ve accesos fuera de un bloque en el montón, en la pila y en globales, usos después de liberar y dobles liberaciones.",
  );
  m.g.paso(
    0,
    () => {
      m.poner("una", {
        id: "ubsan",
        titulo: "UBSan",
        lineas: ["desbordes, desplazamientos", "nulos, alineación; costo bajo"],
        estado: "nueva",
      });
    },
    "**UBSan** comprueba reglas del lenguaje. No cubre todo lo indefinido: es un grupo de comprobaciones. Con `-fno-sanitize-recover=undefined` termina en el primer error, y tiene un modo para producción, `-fsanitize-minimal-runtime`.",
  );
  m.g.pregunta(2, {
    pregunta: "¿Puedes compilar con `-fsanitize=address,thread`?",
    opciones: opciones([
      ["no", "No: cada uno lleva su propia memoria sombra"],
      ["si", "Sí: cuantas más redes, mejor"],
    ]),
    respuesta: () => "no",
    pista: "Prueba: `not allowed with`.",
    acierto: "El compilador lo rechaza.",
  });
  m.g.paso(
    2,
    () => {
      m.poner("otra", {
        id: "tsan",
        titulo: "TSan",
        lineas: ["carreras de datos", "de 5 a 15 veces, según Clang"],
        estado: "nueva",
      });
      m.fallo = {
        id: "juntos",
        titulo:
          "invalid argument '-fsanitize=address' not allowed with '-fsanitize=thread'",
        norma: "clang++",
      };
    },
    "**TSan** ya lo usaste en hilos y cerrojos. Por eso se compila dos veces: ASan con UBSan, y TSan aparte.",
  );
  m.g.paso(
    3,
    () => {
      m.fallo = {
        id: "msan",
        titulo: "unsupported option '-fsanitize=memory' for target",
        norma: "Apple clang 21",
      };
      m.poner("no", {
        id: "msan",
        titulo: "MSan",
        lineas: ["lecturas sin inicializar", "unas 3 veces, según Clang"],
        estado: "apagada",
        etiqueta: "solo Linux, NetBSD, FreeBSD",
      });
    },
    "**MSan** exige instrumentar todo el código, incluidas las bibliotecas.",
  );
  m.g.paso(
    3,
    () => {
      m.fallo = undefined;
      m.salida = [
        "detect_leaks is not supported on this platform",
        "Process: 1 leak for 112 total leaked bytes.",
      ];
    },
    "Las fugas de memoria tienen detección aparte. La documentación de Clang dice que en macOS se activa con `ASAN_OPTIONS=detect_leaks=1`, pero Apple clang 21 responde esa primera línea. En un Mac la herramienta es `leaks --atExit -- ./programa`, la segunda.",
  );
  m.g.paso(
    2,
    () => {
      m.salida = undefined;
    },
    "Ya has usado esto: el perfil de los ejercicios de la app compila con `b_sanitize=address,undefined`. Cuando una solución tuya falló con un informe largo, era esto.",
  );
  return m.capitulo(codigo);
}

function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s >> 16;
  };
}

const CLAVE = "FUZZ";

export const alcance = (e: string) => {
  let k = 0;
  while (k < CLAVE.length && e[k] === CLAVE[k]) k++;
  return k;
};

export function fuzzear(semilla = 7, tope = 20000) {
  const r = azar(semilla);
  const letras = "FUZAB";
  let mejor = "AAAA";
  const hallados = [{ entrada: mejor, alcance: alcance(mejor), intento: 0 }];
  for (let i = 1; i <= tope; i++) {
    const k = r() % 4;
    const nueva =
      mejor.slice(0, k) + letras[r() % letras.length] + mejor.slice(k + 1);
    if (alcance(nueva) > alcance(mejor)) {
      mejor = nueva;
      hallados.push({ entrada: nueva, alcance: alcance(nueva), intento: i });
      if (alcance(nueva) === CLAVE.length) break;
    }
  }
  return hallados;
}

function fuzzer(): Capitulo {
  const hallados = fuzzear();
  const m = new Mesa([
    ["entrada", "La mejor entrada"],
    ["objetivo", "El código"],
  ]);
  const codigo = [
    "void objetivo(const char* d) {",
    "    if (d[0] == 'F')",
    "        if (d[1] == 'U')",
    "            if (d[2] == 'Z')",
    "                if (d[3] == 'Z')",
    "                    v[9] = 1;   // el fallo",
    "}",
  ];
  m.poner("objetivo", {
    id: "fallo",
    titulo: "v[9] = 1",
    lineas: ["sin pruebas que lleguen"],
    estado: "apagada",
  });
  m.poner("entrada", { id: "e", titulo: "AAAA", lineas: ["intento 0"] });
  m.g.paso(
    0,
    () => {},
    "Un sanitizador solo ve lo que corrió, y tus pruebas nunca llegan a esa línea.",
  );
  m.g.pregunta(1, {
    pregunta:
      "Un **fuzzer** genera entradas, mira qué código ejecutó cada una y muta las que llegan a sitios nuevos. ¿Necesita conocer la clave?",
    opciones: opciones([
      ["no", "No: avanza letra por letra"],
      ["si", "Sí: hay que dársela"],
    ]),
    respuesta: () => (hallados.at(-1)!.alcance === 4 ? "no" : "si"),
    pista: "Cada `if` superado es código nuevo, y esa entrada se conserva.",
    acierto: "Conservar lo que llega más lejos lo cambia todo.",
  });
  for (const h of hallados.slice(1))
    m.g.paso(
      h.alcance,
      () => {
        m.marcar("e", {
          titulo: h.entrada,
          lineas: [`intento ${h.intento}`],
          estado: "nueva",
        });
      },
      `\`${h.entrada}\` pasa ${h.alcance} ${h.alcance === 1 ? "comprobación" : "comprobaciones"}. Es un simulador pequeño, no libFuzzer.`,
    );
  m.g.paso(
    5,
    () => {
      m.marcar("fallo", {
        estado: "error",
        lineas: ["ASan lo convierte en informe"],
      });
    },
    "El fuzzer encuentra el camino y ASan vuelve visible el error. libFuzzer es el de LLVM, con `-fsanitize=fuzzer`: Apple clang 21 no trae su biblioteca, así que aquí no enlaza. **OSS-Fuzz**, de Google, corre esta combinación de forma continua sobre proyectos abiertos.",
  );
  return m.capitulo(codigo);
}

function borrado(): Capitulo {
  const m = new Mesa([
    ["codigo", "Lo que escribiste"],
    ["sale", "Medido con -O2, 10 millones"],
  ]);
  const codigo = [
    "mide_ms([&] {",
    "    std::int64_t s = 0;",
    "    for (int x : v) s += x;",
    "    destino = s;   // volatile",
    "});",
  ];
  m.poner("codigo", {
    id: "b",
    titulo: "for (int x : v) s += x;",
    lineas: ["s no se usa después"],
  });
  m.g.pregunta(2, {
    pregunta:
      "Sin la línea `destino = s`, este bucle mide 0,000 ms con `-O2`. ¿Por qué?",
    opciones: opciones([
      ["rapido", "El procesador es muy rápido"],
      ["borrado", "El compilador lo eliminó"],
    ]),
    respuesta: () => "borrado",
    pista: "`s` no se usa después. ¿Qué efecto observable tiene el cálculo?",
    acierto:
      "Es la regla del **como si** del tema de modelo de memoria: solo debe mantener lo que el programa puede observar.",
  });
  m.g.paso(
    2,
    () => {
      m.marcar("b", { estado: "apagada", etiqueta: "eliminado" });
      m.poner("sale", {
        id: "sin",
        titulo: "sin destino",
        lineas: ["0,000 ms"],
        estado: "error",
      });
    },
    "Hay que hacer el resultado observable.",
  );
  m.g.paso(
    3,
    () => {
      m.marcar("b", {
        estado: "gana",
        etiqueta: "se conserva",
        lineas: ["destino = s, volatile"],
      });
      m.poner("sale", {
        id: "con",
        titulo: "con destino",
        lineas: ["0,492 ms"],
        estado: "gana",
      });
    },
    "Una variable `volatile` no se puede eliminar. Medidas guardadas en `medir-O2.salida.txt`, de esta Mac. El defecto opuesto también existe: si el compilador conoce los datos, calcula el resultado y mides una constante.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_REDES = {
  silencio,
  informe,
  redes,
  familia,
  fuzzer,
  borrado,
} as const;
export type CapituloRedes = keyof typeof CAPITULOS_REDES;

export function probarRed(f: Fallo, r: Red) {
  const m = new Mesa([
    ["fallo", "El fallo"],
    ["red", "La red"],
  ]);
  const bien = ve(f, r);
  m.g.paso(
    [],
    () => {
      m.poner("fallo", {
        id: "f",
        titulo: FALLOS[f],
        estado: bien ? "gana" : "base",
      });
      m.poner("red", {
        id: "r",
        titulo: NOMBRE_RED[r],
        lineas: [bien ? "lo ve" : "no lo ve"],
        estado: bien ? "gana" : "apagada",
      });
      if (bien) m.enlazar("r", "f");
    },
    bien
      ? `${NOMBRE_RED[r]} lo atrapó en esta Mac.`
      : `${NOMBRE_RED[r]} no dijo nada aquí. Sirve otra red: prueba.`,
  );
  const logros = new Set<string>();
  if (bien) {
    if (r === "avisos" || r === "analisis") logros.add("antes");
    if (r === "tsan") logros.add("hilos");
    if (r === "leaks") logros.add("fuga");
  }
  return { pasos: m.g.pasos, codigo: [`// fallos/${f}.cpp`], logros };
}
