import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { Grabador, type Fallo } from "./cpp-traza";

const FIN: Fallo = {
  id: "fin",
  titulo: "Lees donde no hay ningún elemento",
  norma: "[iterator.requirements.general]",
};
const DESTINO: Fallo = {
  id: "destino",
  titulo: "Escribes fuera del vector",
  norma: "[iterator.requirements.general]",
};
const SIN_ORDEN: Fallo = {
  id: "sin-orden",
  titulo: "El rango no está ordenado: esa respuesta no vale nada",
  norma: "[lower.bound]",
};
const COMPARADOR: Fallo = {
  id: "comparador",
  titulo: "heap-buffer-overflow: sort se salió del vector",
  norma: "[alg.sorting]",
};

const opciones = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));

function escenario() {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  return { c, g };
}

function codigo(pasos: PasoCeldas[], lineas: readonly string[], desde = 0) {
  for (const p of pasos.slice(desde)) p.codigo ??= lineas;
}

export const CODIGO_BUSCAR = [
  "template <typename It, typename T>",
  "It buscar(It inicio, It fin, const T& valor) {",
  "    for (; inicio != fin; ++inicio) {",
  "        if (*inicio == valor) return inicio;",
  "    }",
  "    return fin;",
  "}",
];

function buscar(g: Grabador<FotoCeldas>, c: Cinta, valor: number) {
  const datos = c.valores("v");
  c.marca("v", "inicio", 0);
  c.marca("v", "fin", datos.length);
  g.paso(
    1,
    () => {},
    `Busca ${valor}. La función solo tiene dos iteradores: nunca ve el vector.`,
  );
  for (let k = 0; k < datos.length; k++) {
    const igual = datos[k] === String(valor);
    g.paso(
      3,
      () => {
        c.marca("v", "inicio", k);
        c.enfocar("v", k);
      },
      igual
        ? `\`*inicio\` es ${datos[k]}. Lo encontró: devuelve \`inicio\`, en la posición ${k}.`
        : `\`*inicio\` es ${datos[k]}, no ${valor}. Avanza con \`++inicio\`.`,
    );
    if (igual) return k;
  }
  g.paso(
    5,
    () => {
      c.marca("v", "inicio", datos.length);
      c.enfocar("v");
    },
    `\`inicio\` llegó a \`fin\` y devuelve \`fin\`. Así se dice «no está».`,
  );
  return datos.length;
}

export type Cota = "lower_bound" | "upper_bound";

const CONDICION: Record<Cota, string> = {
  lower_bound: "    if (*medio < valor) bajo = medio + 1;",
  upper_bound: "    if (*medio <= valor) bajo = medio + 1;",
};

export const codigoCota = (cota: Cota) => [
  "auto bajo = inicio, alto = fin;",
  "while (bajo != alto) {",
  "    auto medio = bajo + (alto - bajo) / 2;",
  CONDICION[cota],
  "    else alto = medio;",
  "}",
  "return bajo;",
];

const aLaDerecha = (cota: Cota, x: number, valor: number) =>
  cota === "lower_bound" ? x < valor : x <= valor;

export function cota(cota: Cota, datos: readonly number[], valor: number) {
  let [bajo, alto] = [0, datos.length];
  while (bajo !== alto) {
    const medio = bajo + Math.floor((alto - bajo) / 2);
    if (aLaDerecha(cota, datos[medio]!, valor)) bajo = medio + 1;
    else alto = medio;
  }
  return bajo;
}

function binaria(
  g: Grabador<FotoCeldas>,
  c: Cinta,
  tipo: Cota,
  valor: number,
  nombre: string,
) {
  const datos = c.valores("v").map(Number);
  let [bajo, alto] = [0, datos.length];
  const signo = tipo === "lower_bound" ? "<" : "<=";
  g.paso(
    0,
    () => {
      c.sinMarcas("v");
      c.marca("v", "bajo", bajo);
      c.marca("v", "alto", alto);
      c.enfocar("v");
    },
    `\`${nombre}\`: la respuesta está entre \`bajo\` y \`alto\`.`,
  );
  while (bajo !== alto) {
    const medio = bajo + Math.floor((alto - bajo) / 2);
    const x = datos[medio]!;
    const derecha = aLaDerecha(tipo, x, valor);
    g.paso(
      2,
      () => {
        c.marca("v", "medio", medio);
        c.enfocar("v", medio);
      },
      `El del medio es ${x}. ¿${x} ${signo} ${valor}? ${derecha ? "Sí" : "No"}.`,
    );
    if (derecha) bajo = medio + 1;
    else alto = medio;
    g.paso(
      derecha ? 3 : 4,
      () => {
        c.sinMarca("v", "medio");
        c.marca("v", "bajo", bajo);
        c.marca("v", "alto", alto);
        c.enfocar("v");
      },
      derecha
        ? "La respuesta está a la derecha: `bajo` salta."
        : "La respuesta es esta o una anterior: `alto` baja.",
    );
  }
  g.paso(
    6,
    () => {
      c.sinMarca("v", "alto");
      c.sinMarca("v", "bajo");
      c.marca("v", nombre, bajo);
    },
    `\`bajo\` y \`alto\` se juntan. Devuelve la posición ${bajo}.`,
  );
  return bajo;
}

export const CODIGO_REMOVE = [
  "auto escribe = inicio;",
  "for (auto lee = inicio; lee != fin; ++lee) {",
  "    if (*lee != valor) *escribe++ = *lee;",
  "}",
  "return escribe;",
];

function quitar(g: Grabador<FotoCeldas>, c: Cinta, valor: number) {
  const n = c.valores("v").length;
  let escribe = 0;
  g.paso(
    0,
    () => {
      c.marca("v", "escribe", 0);
      c.marca("v", "lee", 0);
    },
    "`lee` recorre todo. `escribe` señala dónde va el siguiente que se queda.",
  );
  for (let lee = 0; lee < n; lee++) {
    const x = c.valores("v")[lee]!;
    const queda = x !== String(valor);
    g.paso(
      2,
      () => {
        c.marca("v", "lee", lee);
        c.enfocar("v", lee);
        if (queda) c.escribir("v", escribe, x);
        if (queda) escribe += 1;
        c.marca("v", "escribe", escribe);
      },
      queda
        ? `${x} se queda: se copia en \`escribe\`, que avanza.`
        : `${x} sobra: \`escribe\` no se mueve.`,
    );
  }
  g.paso(
    4,
    () => {
      c.sinMarca("v", "lee");
      c.sinMarca("v", "escribe");
      c.marca("v", "útil hasta", escribe);
      const estados: Record<number, "queda" | "cola"> = {};
      for (let k = 0; k < n; k++) estados[k] = k < escribe ? "queda" : "cola";
      c.pintar("v", estados);
    },
    `Devuelve la posición ${escribe}. Lo que sigue son valores válidos, pero sin sentido.`,
  );
  return escribe;
}

export const CODIGO_UNIQUE = [
  "auto escribe = inicio;",
  "for (auto lee = inicio + 1; lee != fin; ++lee) {",
  "    if (*lee != *escribe) *++escribe = *lee;",
  "}",
  "return escribe + 1;",
];

function unico(g: Grabador<FotoCeldas>, c: Cinta) {
  const n = c.valores("v").length;
  let escribe = 0;
  g.paso(
    0,
    () => {
      c.sinMarcas("v");
      c.pintar("v", "base");
      c.marca("v", "escribe", 0);
      c.marca("v", "lee", 1);
    },
    "`lee` compara cada elemento con el último que se quedó, y con ninguno más.",
  );
  for (let lee = 1; lee < n; lee++) {
    const v = c.valores("v");
    const x = v[lee]!;
    const nuevo = x !== v[escribe];
    const ultimo = v[escribe]!;
    g.paso(
      2,
      () => {
        c.marca("v", "lee", lee);
        c.enfocar("v", escribe, lee);
        if (nuevo) {
          escribe += 1;
          c.escribir("v", escribe, x);
          c.marca("v", "escribe", escribe);
        }
      },
      nuevo
        ? `${x} es distinto de su vecino ${ultimo}: se queda.`
        : `${x} repite a su vecino: se salta.`,
    );
  }
  const fin = escribe + 1;
  g.paso(
    4,
    () => {
      c.sinMarcas("v");
      c.marca("v", "útil hasta", fin);
      const estados: Record<number, "queda" | "cola"> = {};
      for (let k = 0; k < n; k++) estados[k] = k < fin ? "queda" : "cola";
      c.pintar("v", estados);
    },
    `Devuelve la posición ${fin}.`,
  );
  return fin;
}

export function pasosRango() {
  const { c, g } = escenario();
  c.tira("v", "v", [70, 90, 50, 60, 80]);
  const leer = (k: number) => {
    const x = c.valores("v")[k];
    c.enfocar("v", k);
    if (x === undefined) c.fallo = FIN;
    else c.salida.push(x);
  };
  g.paso(
    0,
    () => {},
    "Cinco enteros seguidos en memoria. La casilla punteada del final no es un elemento: no hay nada ahí.",
  );
  g.paso(
    1,
    () => c.marca("v", "it", 0),
    "`v.begin()` da un iterador al primer elemento. Se comporta como un puntero.",
  );
  g.paso(2, () => leer(0), "`*it` da el elemento.");
  g.pregunta(4, {
    pregunta: "`++it` y luego `*it`. ¿Qué imprime?",
    opciones: opciones([
      ["70", "70"],
      ["90", "90"],
      ["71", "71"],
    ]),
    pista: "`++it` no toca el valor: mueve el iterador.",
    acierto: "`++it` avanza una posición y `*it` lee lo que hay ahí.",
    respuesta: () => c.salida.at(-1)!,
  });
  g.paso(
    4,
    () => {
      c.marca("v", "it", 1);
      leer(1);
    },
    "`++it` avanzó una posición, y `*it` leyó el 90.",
  );
  g.pregunta(6, {
    pregunta: "`it = v.end()` y luego `*it`. ¿Qué pasa?",
    opciones: opciones([
      ["80", "Lee 80, el último"],
      ["nada", "No hay elemento: no se puede leer"],
    ]),
    pista: "`end` señala una posición después del último.",
    acierto: "`end` es solo una frontera. Leerla es comportamiento indefinido.",
    respuesta: () => (c.fallo ? "nada" : "80"),
  });
  g.paso(
    6,
    () => {
      c.marca("v", "it", 5, true);
      leer(5);
    },
    "`end` es solo una frontera. Leerla es comportamiento indefinido.",
  );
  g.paso(
    7,
    () => {
      c.fallo = undefined;
      c.marca("v", "it", 0);
      c.marca("v", "fin", 5);
      c.enfocar("v");
      c.cuenta("fin - it", 5);
    },
    "Restar dos iteradores da cuántos elementos hay entre ellos: aquí, 5.",
  );
  g.paso(
    8,
    () => {
      c.tira("w", "vacio", []);
      c.marca("w", "begin", 0);
    },
    "En un vector vacío, `begin` y `end` son la misma posición. Un rango vacío no necesita ningún caso especial.",
  );
  codigo(g.pasos, [
    "std::vector<int> v{70, 90, 50, 60, 80};",
    "auto it = v.begin();",
    'std::println("{}", *it);',
    "++it;",
    'std::println("{}", *it);',
    "it = v.end();",
    'std::println("{}", *it);   // mal',
    "auto n = v.end() - v.begin();",
    "std::vector<int> vacio;",
  ]);
  return g.pasos;
}

export function pasosBuscar() {
  const { c, g } = escenario();
  const datos = [70, 90, 50, 60, 80];
  c.tira("v", "v", datos);
  buscar(g, c, 50);
  g.pregunta(5, {
    pregunta: "Ahora busca 55. ¿Qué devuelve?",
    opciones: opciones([
      ["5", "`fin`: la posición 5, donde no hay nada"],
      ["0", "`inicio`: la posición 0"],
      ["-1", "-1, como en otros lenguajes"],
    ]),
    pista: "Solo puede devolver un iterador, y el bucle termina en `fin`.",
    acierto: "Devuelve `fin`. Por eso siempre se compara antes de usarlo.",
    respuesta: () => "5",
  });
  c.tira("v", "v", datos);
  buscar(g, c, 55);
  codigo(g.pasos, CODIGO_BUSCAR);
  return g.pasos;
}

export const ORDENADOS = [40, 50, 60, 70, 80, 90, 90] as const;

export function pasosCotas() {
  const { c, g } = escenario();
  c.tira("v", "o", ORDENADOS);
  const desde = binaria(g, c, "lower_bound", 60, "lower_bound(60)");
  codigo(g.pasos, codigoCota("lower_bound"));
  const inicio = g.pasos.length;
  g.pregunta(0, {
    pregunta:
      "`upper_bound(80)` da el primero **mayor** que 80. ¿En qué posición cae?",
    opciones: opciones([
      ["4", "4, sobre el 80"],
      ["5", "5, sobre el primer 90"],
      ["7", "7, en `end`"],
    ]),
    pista: "Busca el primer elemento estrictamente mayor que 80.",
    acierto: "El primer 90 es el primero mayor que 80.",
    respuesta: () => String(cota("upper_bound", ORDENADOS, 80)),
  });
  const hasta = binaria(g, c, "upper_bound", 80, "upper_bound(80)");
  g.pregunta(6, {
    pregunta: "¿Cuántos valores hay entre 60 y 80, ambos incluidos?",
    opciones: opciones([
      ["2", "2"],
      ["3", "3"],
      ["4", "4"],
    ]),
    pista: "Resta las dos posiciones: 5 menos 2.",
    acierto: "`hasta - desde` es 3: el 60, el 70 y el 80.",
    respuesta: () => String(hasta - desde),
  });
  g.paso(
    6,
    () => {
      c.marca("v", "lower_bound(60)", desde);
      c.marca("v", "upper_bound(80)", hasta);
      c.cuenta("hasta - desde", hasta - desde);
      const estados: Record<number, "queda"> = {};
      for (let k = desde; k < hasta; k++) estados[k] = "queda";
      c.pintar("v", estados);
    },
    "Uno en cada extremo. Con `lower_bound(80)` el 80 se quedaría fuera.",
  );
  codigo(g.pasos, codigoCota("upper_bound"), inicio);
  return g.pasos;
}

export const COMPARACIONES = {
  sort: 22_129_595,
  partial_sort: 1_000_089,
  nth_element: 3_443_821,
};

export const PUNTOS = [70, 90, 50, 90, 60, 80, 40] as const;
export const TRAS = {
  sort: [90, 90, 80, 70, 60, 50, 40],
  partial_sort: [90, 90, 80, 50, 60, 70, 40],
  nth_element: [40, 50, 60, 70, 80, 90, 90],
} as const;

const miles = (n: number) => n.toLocaleString("es-CO");

export function pasosPagar() {
  const { c, g } = escenario();
  const barra = (nombre: keyof typeof COMPARACIONES) => {
    c.barras.push({
      nombre,
      valor: COMPARACIONES[nombre],
      texto: `${miles(COMPARACIONES[nombre])} comparaciones`,
    });
  };
  c.tira("v", "p", PUNTOS, false);
  g.paso(
    [0, 1],
    () => {},
    "Siete puntuaciones. Quieres las tres mejores, y ordenar todo es una forma de conseguirlas.",
  );
  g.paso(
    1,
    () => {
      TRAS.sort.forEach((x, k) => c.escribir("v", k, x));
      c.pintar("v", "queda");
      barra("sort");
    },
    "`sort` ordena los siete. Medido con un millón de enteros, hace más de 22 millones de comparaciones.",
  );
  g.pregunta(2, {
    pregunta: "`partial_sort` solo ordena los tres primeros. ¿Cuánto cuesta?",
    opciones: opciones([
      ["casi-igual", "Casi lo mismo que `sort`"],
      ["mucho-menos", "Unas 20 veces menos"],
    ]),
    pista: "El resto del rango no se ordena: cada uno solo se mira una vez.",
    acierto: "Pagas solo por lo que necesitas.",
    respuesta: () =>
      COMPARACIONES.sort / COMPARACIONES.partial_sort > 20
        ? "mucho-menos"
        : "casi-igual",
  });
  g.paso(
    2,
    () => {
      c.tira("v", "p", TRAS.partial_sort, false);
      c.pintar("v", { 0: "queda", 1: "queda", 2: "queda" });
      barra("partial_sort");
    },
    "Los tres primeros quedan ordenados. Los demás no: están en cualquier orden.",
  );
  g.paso(
    3,
    () => {
      c.tira("v", "p", TRAS.nth_element, false);
      c.pintar("v", { 3: "queda" });
      c.marca("v", "mediana", 3);
      barra("nth_element");
    },
    "`nth_element` pone en su sitio solo el de la posición 3, con los menores a un lado y los mayores al otro. La mediana es 70.",
  );
  codigo(g.pasos, [
    "std::vector<int> p{70, 90, 50, 90, 60, 80, 40};",
    "std::sort(p.begin(), p.end(), std::greater<>{});",
    "std::partial_sort(p.begin(), p.begin() + 3, p.end(), std::greater<>{});",
    "std::nth_element(p.begin(), p.begin() + 3, p.end());",
  ]);
  return g.pasos;
}

const REMOVIDOS = [1, 2, 3, 2, 5, 2];

export function pasosQuitar() {
  const { c, g } = escenario();
  c.tira("v", "v", REMOVIDOS);
  const programa = [
    "std::vector<int> v{1, 2, 3, 2, 5, 2};",
    "auto fin = std::remove(v.begin(), v.end(), 2);",
    'std::println("{} {}", v.size(), fin - v.begin());',
    "v.erase(fin, v.end());",
    'std::println("{}", v.size());',
  ];
  g.pregunta(1, {
    pregunta:
      "Hay tres 2. Tras `std::remove`, ¿cuántos elementos tendrá el vector?",
    opciones: opciones([
      ["3", "3"],
      ["6", "6"],
    ]),
    pista:
      "El algoritmo solo tiene dos iteradores. ¿Con qué cambiaría el tamaño?",
    acierto:
      "Seis. Un algoritmo no conoce el contenedor y no puede cambiar su tamaño.",
    respuesta: () => String(c.valores("v").length),
  });
  codigo(g.pasos, programa);
  const desde = g.pasos.length;
  const fin = quitar(g, c, 2);
  codigo(g.pasos, CODIGO_REMOVE, desde);
  g.paso(
    2,
    () => {
      c.salida.push(`${c.valores("v").length} ${fin}`);
    },
    "`size()` sigue en 6. La parte útil acaba en la posición 3.",
  );
  g.paso(
    [3, 4],
    () => {
      c.cortar("v", fin);
      c.sinMarcas("v");
      c.marca("v", "v.end()", fin);
      c.salida.push(String(fin));
    },
    "Solo el contenedor puede borrar: `erase` corta la cola de una vez.",
  );
  codigo(g.pasos, programa);
  return g.pasos;
}

export const sinVecinos = (v: readonly number[]) =>
  v.filter((x, k) => k === 0 || x !== v[k - 1]);

export function pasosUnico() {
  const { c, g } = escenario();
  const datos = [4, 1, 3, 1, 4];
  c.tira("v", "v", datos);
  const programa = [
    "std::vector<int> v{4, 1, 3, 1, 4};",
    "std::unique(v.begin(), v.end());",
    "std::sort(v.begin(), v.end());",
    "v.erase(std::unique(v.begin(), v.end()), v.end());",
  ];
  g.pregunta(1, {
    pregunta: "`{4, 1, 3, 1, 4}`. ¿Cuántos deja `unique` en la parte útil?",
    opciones: opciones([
      ["3", "3: el 4, el 1 y el 3"],
      ["5", "5: no quita nada"],
    ]),
    pista: "Solo compara cada elemento con su vecino.",
    acierto: "Ningún repetido está al lado de su igual, así que no quita nada.",
    respuesta: () => String(sinVecinos(datos).length),
  });
  codigo(g.pasos, programa);
  let desde = g.pasos.length;
  unico(g, c);
  codigo(g.pasos, CODIGO_UNIQUE, desde);
  g.paso(
    2,
    () => {
      c.tira("v", "v", [1, 1, 3, 4, 4]);
    },
    "Por eso primero se ordena: los iguales quedan juntos.",
  );
  codigo(g.pasos, programa, g.pasos.length - 1);
  desde = g.pasos.length;
  const fin = unico(g, c);
  codigo(g.pasos, CODIGO_UNIQUE, desde);
  g.paso(
    3,
    () => {
      c.cortar("v", fin);
      c.sinMarcas("v");
      c.marca("v", "v.end()", fin);
    },
    "Igual que con `remove`, quien corta la cola es el contenedor.",
  );
  codigo(g.pasos, programa, g.pasos.length - 1);
  return g.pasos;
}

export function pasosDestino() {
  const { c, g } = escenario();
  const datos = [70, 90, 50];
  c.tira("v", "v", datos, false);
  c.tira("sal", "sal", []);
  g.pregunta(1, {
    pregunta:
      "`transform` escribe en `sal.begin()`, y `sal` está vacío. ¿Qué pasa?",
    opciones: opciones([
      ["crece", "`sal` crece y guarda los tres"],
      ["fuera", "Escribe fuera del vector"],
    ]),
    pista:
      "Solo tiene un iterador a `sal`, y los iteradores no reservan memoria.",
    acierto: "Un iterador no puede hacer crecer nada.",
    respuesta: () => (c.fallo ? "fuera" : "crece"),
  });
  g.paso(
    1,
    () => {
      c.marca("sal", "sal.begin()", 0, true);
      c.enfocar("v", 0);
      c.fallo = DESTINO;
    },
    "`sal.begin()` es también su final: no hay ningún sitio donde escribir.",
  );
  g.paso(
    2,
    () => {
      c.fallo = undefined;
      c.tira("sal", "sal", []);
    },
    "`std::back_inserter(sal)` es un iterador especial: al escribir en él, llama a `push_back`.",
  );
  datos.forEach((x, k) =>
    g.paso(
      2,
      () => {
        c.enfocar("v", k);
        c.agregar("sal", x + 1);
      },
      `Escribe ${x + 1}: el vector crece solo.`,
    ),
  );
  codigo(g.pasos, [
    "std::vector<int> sal;",
    "std::transform(v.begin(), v.end(), sal.begin(), mas1);   // mal",
    "std::transform(v.begin(), v.end(), std::back_inserter(sal), mas1);",
  ]);
  return g.pasos;
}

export const acumular = (datos: readonly number[], entero: boolean) =>
  datos.reduce((t, x) => (entero ? Math.trunc(t + x) : t + x), 0);

export function pasosAcumular() {
  const { c, g } = escenario();
  const datos = [0.5, 0.5, 0.5];
  c.tira("v", "v", datos);
  const correr = (linea: number, entero: boolean) => {
    let total = 0;
    c.cuenta("total", 0);
    datos.forEach((x, k) => {
      const suma = total + x;
      const siguiente = acumular([suma], entero);
      g.paso(
        linea,
        () => {
          total = siguiente;
          c.enfocar("v", k);
          c.cuenta("total", total);
          if (k === datos.length - 1) c.salida.push(String(total));
        },
        entero
          ? `${suma} se guarda en un \`int\`: queda ${siguiente}.`
          : `${suma} se guarda en un \`double\`.`,
      );
    });
  };
  g.pregunta(1, {
    pregunta: "Con el `0` inicial, ¿cuánto da la suma?",
    opciones: opciones([
      ["1.5", "1.5"],
      ["0", "0"],
    ]),
    pista: "`0` es un `int`, y su tipo decide en qué tipo se suma.",
    acierto:
      "El tercer argumento decide el tipo de la suma, y `0` es un `int`.",
    respuesta: () => String(acumular(datos, true)),
  });
  correr(1, true);
  g.paso(2, () => {}, "Con `0.0`, la suma se hace en `double`.");
  correr(2, false);
  codigo(g.pasos, [
    "std::vector<double> v{0.5, 0.5, 0.5};",
    "std::accumulate(v.begin(), v.end(), 0);     // mal",
    "std::accumulate(v.begin(), v.end(), 0.0);",
  ]);
  return g.pasos;
}

export function pasosEstricto() {
  const { c, g } = escenario();
  const correr = (nombre: string, comp: (a: number, b: number) => boolean) => {
    c.tira("v", "memoria", [5, 5, 5, 5, "??"], false);
    c.pintar("v", { 4: "fuera" });
    const pivote = 5;
    for (let i = 0; ; i++) {
      const x = c.valores("v")[i]!;
      if (x === "??") {
        g.paso(
          2,
          () => {
            c.marca("v", "i", i, true);
            c.fallo = COMPARADOR;
          },
          "Nadie lo paró. Medido con ASan: lee justo después del último byte del vector.",
        );
        return;
      }
      const sigue = comp(Number(x), pivote);
      g.paso(
        2,
        () => {
          c.marca("v", "i", i);
          c.enfocar("v", i);
        },
        `\`comp(5, 5)\` con \`${nombre}\` es ${sigue}. ${sigue ? "Avanza." : "Se para aquí."}`,
      );
      if (!sigue) return;
    }
  };
  g.paso(
    [0, 1],
    () => {
      c.tira("v", "memoria", [5, 5, 5, 5, "??"], false);
      c.pintar("v", { 4: "fuera" });
    },
    "Dentro de `sort`, un bucle avanza sin mirar el final, para ir más rápido: cuenta con que el comparador lo pare.",
  );
  correr("<", (a, b) => a < b);
  g.pregunta(2, {
    pregunta: "Con `<=` y todos iguales, ¿qué pasa?",
    opciones: opciones([
      ["para", "Se para en el primero"],
      ["sale", "Nunca se para y se sale del vector"],
    ]),
    pista: "`5 <= 5` es verdadero para cada elemento.",
    acierto: "Un `a` que va antes que sí mismo rompe el trato.",
    respuesta: () => (c.fallo ? "sale" : "para"),
  });
  correr("<=", (a, b) => a <= b);
  codigo(g.pasos, [
    "// dentro de sort: partir alrededor de un pivote",
    "auto i = inicio;",
    "while (comp(*i, pivote)) ++i;   // no compara con fin",
  ]);
  return g.pasos;
}

interface Pedido {
  cliente: string;
  llegada: number;
}
interface Jugador {
  nombre: string;
  puntos: number;
}

function insertar<T>(
  g: Grabador<FotoCeldas>,
  c: Cinta,
  datos: readonly T[],
  texto: (x: T) => string,
  comp: (a: T, b: T) => boolean,
) {
  const v = [...datos];
  for (let i = 1; i < v.length; i++) {
    const x = v[i]!;
    let j = i;
    while (j > 0 && comp(x, v[j - 1]!)) {
      v[j] = v[j - 1]!;
      j -= 1;
    }
    v[j] = x;
    const lugar = j;
    g.paso(
      1,
      () => {
        c.tira("v", "datos", v.map(texto), false);
        c.enfocar("v", lugar);
      },
      lugar === i
        ? `${texto(x)} se queda donde está: no va antes de nadie.`
        : `${texto(x)} pasa delante de los que van después que él.`,
    );
  }
  return v;
}

export const PEDIDOS: readonly Pedido[] = [
  { cliente: "luz", llegada: 1 },
  { cliente: "ana", llegada: 2 },
  { cliente: "luz", llegada: 3 },
  { cliente: "ana", llegada: 4 },
];
export const JUGADORES: readonly Jugador[] = [
  { nombre: "ana", puntos: 5 },
  { nombre: "luz", puntos: 9 },
  { nombre: "eva", puntos: 5 },
];
const textoPedido = (p: Pedido) => `${p.cliente}${p.llegada}`;

const ordenarPedidos = (g: Grabador<FotoCeldas>, c: Cinta) =>
  insertar(g, c, PEDIDOS, textoPedido, (a, b) => a.cliente < b.cliente);

export const antesJugador = (a: Jugador, b: Jugador) =>
  b.puntos !== a.puntos ? b.puntos < a.puntos : a.nombre < b.nombre;

export function pasosEstable() {
  const { c, g } = escenario();
  c.tira("v", "datos", PEDIDOS.map(textoPedido), false);
  g.pregunta(0, {
    pregunta:
      "`luz1`, `ana2`, `luz3`, `ana4`: cliente y orden de llegada. Tras ordenar por cliente con `stable_sort`, ¿cómo quedan los de `ana`?",
    opciones: opciones([
      ["ana2", "`ana2` y luego `ana4`"],
      ["ana4", "`ana4` y luego `ana2`"],
      ["cualquiera", "En cualquier orden"],
    ]),
    pista: "Estable significa que los equivalentes conservan su orden.",
    acierto: "Los equivalentes conservan el orden en que llegaron.",
    respuesta: () =>
      [...PEDIDOS]
        .sort((a, b) => a.cliente.localeCompare(b.cliente))
        .map(textoPedido)
        .find((t) => t.startsWith("ana"))!,
  });
  g.paso(0, () => {}, "Empieza a colocar uno por uno.");
  ordenarPedidos(g, c);
  codigo(g.pasos, [
    "std::stable_sort(p.begin(), p.end(), [](const Pedido& a, const Pedido& b) {",
    "    return a.cliente < b.cliente;",
    "});",
  ]);
  const inicio = g.pasos.length;
  g.paso(
    0,
    () => {
      c.tira(
        "v",
        "datos",
        JUGADORES.map((j) => `${j.nombre} ${j.puntos}`),
        false,
      );
    },
    "`std::sort` no promete nada sobre los empates. Para ordenar por dos campos, desempata en el comparador.",
  );
  g.paso(
    1,
    () => {
      const final = [...JUGADORES].sort((a, b) =>
        antesJugador(a, b) ? -1 : 1,
      );
      c.tira(
        "v",
        "datos",
        final.map((j) => `${j.nombre} ${j.puntos}`),
        false,
      );
      c.pintar("v", "queda");
    },
    "`puntos` va cruzado, para que el mayor salga primero; `nombre`, derecho. Ana y Eva empatan a 5: decide el nombre.",
  );
  codigo(
    g.pasos,
    [
      "std::sort(v.begin(), v.end(), [](const Jugador& a, const Jugador& b) {",
      "    return std::tie(b.puntos, a.nombre) < std::tie(a.puntos, b.nombre);",
      "});",
    ],
    inicio,
  );
  return g.pasos;
}

export const MILISEGUNDOS = { qsort: 376, sort: 79 };

export function pasosQsort() {
  const { c, g } = escenario();
  g.paso(
    [0, 1],
    () => {
      c.barras.push({
        nombre: "qsort",
        valor: MILISEGUNDOS.qsort,
        texto: `${MILISEGUNDOS.qsort} ms`,
      });
    },
    "`qsort` recibe un puntero a función: cada comparación es una llamada indirecta.",
  );
  g.pregunta(2, {
    pregunta:
      "Los mismos cinco millones de enteros con `std::sort`, donde el comparador es parte del tipo. ¿Qué crees?",
    opciones: opciones([
      ["igual", "Tarda lo mismo: el trabajo es el mismo"],
      ["lento", "Tarda más: tiene más abstracción"],
      ["rapido", "Tarda varias veces menos"],
    ]),
    pista:
      "La plantilla genera una versión para ese comparador, y el compilador puede incrustarlo.",
    acierto: "Más abstracción, y aquí menos costo.",
    respuesta: () =>
      MILISEGUNDOS.sort * 2 < MILISEGUNDOS.qsort ? "rapido" : "igual",
  });
  g.paso(
    2,
    () => {
      c.barras.push({
        nombre: "std::sort",
        valor: MILISEGUNDOS.sort,
        texto: `${MILISEGUNDOS.sort} ms`,
      });
    },
    "Casi cinco veces menos, en esta máquina con `-O2`. Es lo que aprendiste en plantillas: el compilador incrusta el comparador.",
  );
  codigo(g.pasos, [
    "qsort(v.data(), v.size(), sizeof(int), compara);",
    "",
    "std::sort(w.begin(), w.end());",
  ]);
  return g.pasos;
}

export function pasosFronteras() {
  const { c, g } = escenario();
  const v = [70, 90, 50, 60, 80];
  c.tira("v", "v", v);
  const buscar = (x: number) => {
    const k = v.indexOf(x);
    return k < 0 ? v.length : k;
  };
  g.paso(
    0,
    () => {
      c.marca("v", "begin", 0);
      c.marca("v", "end", v.length);
      c.cuenta("end - begin", v.length);
    },
    "Es la convención `[0, n)` que usas en C: se incluye el inicio y se excluye el final. `end - begin` es el número de elementos.",
  );
  g.paso(
    1,
    () => {
      c.sinMarcas("v");
      c.marca("v", "it", buscar(50));
      c.salida.push(`en la posición ${buscar(50)}`);
    },
    "`std::find` recorre hasta dar con el valor. `it - v.begin()` da la posición, y `auto` deduce el tipo del iterador, que no hace falta escribir.",
  );
  g.pregunta(3, {
    pregunta: "`std::find` busca un 99, que no está. ¿Qué devuelve?",
    opciones: opciones([
      ["end", "`v.end()`"],
      ["ultimo", "Un iterador al último"],
      ["nulo", "Un iterador nulo"],
    ]),
    pista: "Hace falta una posición que no sea ningún elemento.",
    acierto: "`end` sirve para decir «no encontrado».",
    respuesta: () => (buscar(99) === v.length ? "end" : "ultimo"),
  });
  g.paso(
    3,
    () => {
      c.sinMarcas("v");
      c.marca("v", "it", buscar(99));
    },
    "Por eso se compara con `v.end()` antes de leer.",
  );
  g.paso(
    4,
    () => {
      c.tira("w", "w, vacío", []);
      c.marca("w", "begin", 0);
      c.marca("w", "end", 0);
      c.cuenta("end - begin", 0);
    },
    "Un rango vacío es `begin == end`: los bucles no necesitan un caso aparte.",
  );
  codigo(g.pasos, [
    "std::vector<int> v{70, 90, 50, 60, 80};",
    "auto it = std::find(v.begin(), v.end(), 50);",
    'if (it != v.end()) std::println("en la posición {}", it - v.begin());',
    "auto no = std::find(v.begin(), v.end(), 99);",
    "std::vector<int> w;",
  ]);
  return g.pasos;
}

export function escriturasUnoAUno(datos: readonly number[], x: number) {
  const v = [...datos];
  let escrituras = 0;
  for (let k = v.indexOf(x); k >= 0; k = v.indexOf(x)) {
    escrituras += v.length - k - 1;
    v.splice(k, 1);
  }
  return escrituras;
}

export function escriturasCompactar(datos: readonly number[], x: number) {
  const primero = datos.indexOf(x);
  return primero < 0 ? 0 : datos.slice(primero).filter((y) => y !== x).length;
}

export function pasosBorrar() {
  const { c, g } = escenario();
  const v = [1, 2, 3, 2, 5, 2];
  const barra = (nombre: string, valor: number) => {
    c.barras.push({ nombre, valor, texto: `${valor} escrituras` });
  };
  c.tira("v", "v", v);
  g.paso(
    0,
    () => barra("erase, uno por uno", escriturasUnoAUno(v, 2)),
    "Si borraras los 2 con `erase` uno por uno, cada borrado correría todo lo que sigue.",
  );
  g.pregunta(1, {
    pregunta:
      "`remove` y luego un `erase` que corta la cola. ¿Cuántas escrituras?",
    opciones: opciones([
      ["menos", "Menos: es una sola pasada"],
      ["igual", "Las mismas"],
    ]),
    pista: "Cada elemento que se queda se escribe una vez.",
    acierto: "Menos. Es O(n): primero compactar, y luego el contenedor corta.",
    respuesta: () =>
      escriturasCompactar(v, 2) < escriturasUnoAUno(v, 2) ? "menos" : "igual",
  });
  g.paso(
    1,
    () => barra("remove y erase", escriturasCompactar(v, 2)),
    "Eso se llamó durante años el modismo _erase-remove_.",
  );
  g.paso(
    2,
    () => {},
    "Desde C++20, `std::erase(v, 2)` y `std::erase_if(v, condicion)` lo hacen en una llamada, y son lo que debes escribir.",
  );
  codigo(g.pasos, [
    "for (auto it = v.begin(); it != v.end();) /* erase */;",
    "v.erase(std::remove(v.begin(), v.end(), 2), v.end());",
    "std::erase(v, 2);",
  ]);
  return g.pasos;
}

export function pasosIndice() {
  const { c, g } = escenario();
  const v = [10, 20, 30, 40];
  c.tira("v", "v", v);
  g.paso(
    1,
    () => {
      c.marca("v", "v[2]", 2);
      c.salida.push(String(v[2]));
    },
    "Un **índice** no es un iterador: es una cuenta desde el principio. Hoy, `v[2]` es el 30.",
  );
  g.pregunta(2, {
    pregunta: "Borras el elemento 1. ¿Qué lee ahora `v[2]`?",
    opciones: opciones([
      ["40", "40"],
      ["30", "30"],
    ]),
    pista: "Lo que había detrás del borrado se corre una posición.",
    acierto:
      "40. El índice sigue siendo válido, y no identifica a un elemento.",
    respuesta: () => c.salida.at(-1)!,
  });
  g.paso(
    2,
    () => {
      v.splice(1, 1);
      v.forEach((x, k) => c.escribir("v", k, x));
      c.cortar("v", v.length);
      c.salida.push(String(v[2]));
    },
    "Un índice no se invalida así: `v[3]` sigue siendo válido tras una mudanza. Pero tu índice señala otro elemento.",
  );
  codigo(g.pasos, [
    "std::vector<int> v{10, 20, 30, 40};",
    "int x = v[2];",
    "v.erase(v.begin() + 1);",
  ]);
  return g.pasos;
}

export const CAPITULOS = {
  fronteras: pasosFronteras,
  indice: pasosIndice,
  borrar: pasosBorrar,
  rango: pasosRango,
  buscar: pasosBuscar,
  cotas: pasosCotas,
  pagar: pasosPagar,
  quitar: pasosQuitar,
  unico: pasosUnico,
  destino: pasosDestino,
  acumular: pasosAcumular,
  estricto: pasosEstricto,
  estable: pasosEstable,
  qsort: pasosQsort,
};
export type CapituloGuiado = keyof typeof CAPITULOS;

export type Algoritmo = "find" | Cota | "remove" | "unique";

export const ALGORITMOS: readonly { id: Algoritmo; texto: string }[] = [
  { id: "find", texto: "find" },
  { id: "lower_bound", texto: "lower_bound" },
  { id: "upper_bound", texto: "upper_bound" },
  { id: "remove", texto: "remove" },
  { id: "unique", texto: "unique" },
];

export const DATOS: readonly { id: string; valores: readonly number[] }[] = [
  { id: "ordenado", valores: [10, 20, 20, 30, 40] },
  { id: "salteados", valores: [4, 1, 3, 1, 4] },
  { id: "doses", valores: [1, 2, 3, 2, 5, 2] },
];

const ordenado = (v: readonly number[]) =>
  v.every((x, k) => k === 0 || v[k - 1]! <= x);

export interface Prueba {
  pasos: PasoCeldas[];
  logros: string[];
}

export function probar(a: Algoritmo, datos: string, valor: number): Prueba {
  const { c, g } = escenario();
  const v = DATOS.find((d) => d.id === datos)!.valores;
  c.tira("v", "v", v);
  const logros: string[] = [];
  const n = v.length;
  if (a === "find") {
    if (buscar(g, c, valor) === n) logros.push("no-esta");
    codigo(g.pasos, CODIGO_BUSCAR);
  } else if (a === "remove") {
    if (quitar(g, c, valor) === n) logros.push("no-quita");
    codigo(g.pasos, CODIGO_REMOVE);
  } else if (a === "unique") {
    const fin = unico(g, c);
    if (fin === n && new Set(v).size < n) logros.push("vecinos");
    codigo(g.pasos, CODIGO_UNIQUE);
  } else {
    binaria(g, c, a, valor, a);
    if (!ordenado(v)) {
      logros.push("sin-orden");
      g.paso(
        6,
        () => {
          c.fallo = SIN_ORDEN;
        },
        "La búsqueda partió el rango suponiendo que estaba ordenado, y no lo está.",
      );
    } else if (!v.includes(valor)) logros.push("ausente");
    codigo(g.pasos, codigoCota(a));
  }
  return { pasos: g.pasos, logros };
}
