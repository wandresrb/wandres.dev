import {
  Avl,
  arbolMinimo,
  minimoDeNodos,
  signo,
  type Bloque,
  type Cuenta,
  type Errores,
  type Id,
  type Paso,
  type Plano,
} from "./avl";

export const CAPITULOS = [
  "problema",
  "regla",
  "minimo",
  "giro",
  "exterior",
  "interior",
  "siete",
  "error",
  "parar",
] as const;

export type Capitulo = (typeof CAPITULOS)[number];

export interface Guion {
  avl: Avl;
  pasos: Paso[];
}

type Extra = Omit<Paso, "texto" | "foto" | "bloque">;

const miles = (v: number) => v.toLocaleString("es-CO");

const NODO_NS = 100;

function tiempo(nodos: number) {
  const ns = nodos * NODO_NS;
  if (ns < 1000) return `${ns} ns`;
  const [v, u] = ns < 1e6 ? [ns / 1e3, "µs"] : [ns / 1e6, "ms"];
  return `${String(Math.round(v * 10) / 10).replace(".", ",")} ${u}`;
}

const contador = (a: Avl) => (): readonly Cuenta[] => [
  { nombre: "altura", valor: String(a.altura()), activa: true },
  { nombre: "rotaciones", valor: String(a.rotaciones) },
];

function problema(): Guion {
  const a = new Avl([], { equilibra: false });
  const pasos: Paso[] = [];
  const medir = (activa = false): Cuenta[] => {
    const nodos = a.altura() + 1;
    return [
      { nombre: "claves", valor: String(a.n) },
      { nombre: "altura", valor: a.n ? String(a.altura()) : "·", activa: true },
      { nombre: "peor búsqueda", valor: `${nodos} nodos` },
      { nombre: "tiempo", valor: tiempo(nodos), activa },
    ];
  };
  const nota = (texto: string, e: Extra = {}) =>
    pasos.push(
      a.paso(texto, { marcas: "no", cuentas: medir(), ...e }, "altura"),
    );
  nota(
    "Las claves llegan de menor a mayor: fechas, identificadores que crecen, un archivo ya ordenado. Usas el árbol de búsqueda tal cual.",
  );
  for (const c of [1, 2, 3]) {
    a.meterSolo(c);
    nota(
      c === 1
        ? "Llega el 1: es la raíz."
        : `Llega el ${c}: es mayor que todas, y baja hasta el fondo por la derecha.`,
      { foco: c },
    );
  }
  for (const c of [4, 5, 6, 7]) a.meterSolo(c);
  nota(
    "Del 4 al 7, igual. Siete claves y altura 6: es una lista enlazada con otro nombre.",
    { foco: 7 },
  );
  nota(
    "Buscar el 7 pasa por los siete nodos. Cada nodo vive en otro sitio de la memoria, y saltar a él tarda unos 100 ns.",
    { camino: [1, 2, 3, 4, 5, 6, 7], foco: 7, cuentas: medir(true) },
  );
  a.plantar({
    clave: 4,
    izq: { clave: 2, izq: { clave: 1 }, der: { clave: 3 } },
    der: { clave: 6, izq: { clave: 5 }, der: { clave: 7 } },
  });
  nota(
    "Las mismas claves, si hubieran llegado como 4, 2, 6, 1, 3, 5, 7. La recta es igual, la altura baja de 6 a 2, y buscar el 7 toca tres nodos.",
    { camino: [4, 6, 7], foco: 7, lento: true, cuentas: medir(true) },
  );
  const fila = (n: number): Cuenta[] => {
    const h = Math.round(Math.log2(n));
    return [
      { nombre: "claves", valor: miles(n) },
      { nombre: "en línea", valor: tiempo(n), activa: true },
      { nombre: "árbol bajo", valor: `${tiempo(h)}, altura ${h}` },
    ];
  };
  nota(
    "Con 1.000 claves, la misma búsqueda es 100 veces más lenta en línea que en un árbol bajo.",
    { cuentas: fila(1000) },
  );
  nota(
    "De dos microsegundos a una décima de segundo. Y no es un caso raro: basta con que los datos lleguen ordenados.",
    {
      cuentas: fila(1000000),
      predice: {
        enunciado:
          "con un millón de claves en línea y 100 ns por nodo, ¿cuánto tarda la peor búsqueda?",
        respuesta: "ms",
        opciones: [
          { valor: "us", etiqueta: "2 µs" },
          { valor: "um", etiqueta: "100 µs" },
          { valor: "ms", etiqueta: "100 ms" },
        ],
        pista: "Un millón de nodos por 100 ns cada uno.",
      },
    },
  );
  return { avl: a, pasos };
}

function regla(): Guion {
  const a = new Avl([40, 20, 60, 10, 50, 70], { equilibra: false });
  const pasos: Paso[] = [];
  const nota = (texto: string, e: Extra, linea: string) =>
    pasos.push(a.paso(texto, { linea, ...e }, "altura"));
  const cuenta = (c: number): Cuenta[] => {
    const f = a.foto();
    const n = f.nodos.find((m) => m.clave === c)!;
    const alt = (id: Id | null) => f.nodos.find((m) => m.id === id)?.alt ?? -1;
    return [
      { nombre: "izquierda", valor: signo(alt(n.izq)).replace("+", "") },
      { nombre: "derecha", valor: signo(alt(n.der)).replace("+", "") },
      { nombre: `balance del ${c}`, valor: signo(n.bal), activa: true },
    ];
  };
  nota(
    "Para vigilar la forma sin recorrer el árbol, cada nodo guarda su altura: los enlaces hasta su hoja más lejana. Es el h debajo de él.",
    { marcas: "altura" },
    "altura(n)",
  );
  nota(
    "Una hoja mide 0. Un enlace vacío cuenta −1: así la cuenta de cada hoja da 1 + (−1) = 0.",
    { marcas: "altura", foco: 50, oro: [10, 70] },
    "altura(nada)",
  );
  nota(
    "El 20 tiene un hijo de altura 0 y un enlace vacío: 1 + máx(0, −1) = 1. Cada altura sale de sus dos hijos, sin bajar más.",
    { marcas: "altura", foco: 20 },
    "altura(n)",
  );
  nota(
    "El balance de un nodo es la altura de su izquierdo menos la del derecho. Es la pastilla a su derecha. En el 20, +1: pesa un poco la izquierda.",
    { foco: 20, cuentas: cuenta(20) },
    "balance(n)",
  );
  nota(
    "Esta es la garantía: en cada nodo, las alturas de los hijos difieren como mucho en 1. El balance solo puede ser −1, 0 o +1. Un árbol que la mantiene se llama AVL, por Adelson-Velsky y Landis, 1962.",
    { foco: 40, cuentas: cuenta(40) },
    "regla",
  );
  a.meterSolo(5);
  const roto = a.idDe(20)!;
  nota(
    "Llega el 5 y las alturas se ponen al día. Mira cada nodo: uno acaba de romper la regla.",
    { marcas: "altura", foco: 5 },
    "regla",
  );
  nota(
    "Es el 20: su izquierda mide 1 y su derecha −1, así que su balance es +2. Su padre, el 40, sigue en +1: la regla se mira nodo por nodo.",
    {
      malos: [roto],
      foco: roto,
      cuentas: cuenta(20),
      predice: {
        enunciado: "un nodo rompe la regla. Tócalo.",
        respuesta: roto,
        sobre: "nodo",
        pista: "Resta las alturas de los dos hijos. Un enlace vacío cuenta −1.",
      },
    },
    "regla",
  );
  return { avl: a, pasos };
}

function minimo(): Guion {
  const pasos: Paso[] = [];
  let a = arbolMinimo(0);
  const nota = (h: number, texto: string, e: Extra = {}) => {
    a = arbolMinimo(h);
    const f = a.foto();
    const raiz = f.nodos.find((n) => n.id === f.raiz)!;
    const clave = f.nodos.find((n) => n.id === raiz.izq)?.clave;
    pasos.push(
      a.paso(
        texto,
        {
          marcas: "dentro",
          sinRecta: true,
          tablaN: h,
          linea: h === 0 ? "N(0)" : h === 1 ? "N(1)" : "N(h) =",
          oro: clave === undefined ? [] : a.rama(clave),
          ...e,
        },
        "minimo",
      ),
    );
  };
  const m = minimoDeNodos;
  const todo = { tablaN: 8, oro: [] };
  const cuentas = (n: string, sin: string, con: string): Cuenta[] => [
    { nombre: "claves", valor: n },
    { nombre: "sin balance", valor: sin },
    { nombre: "con la regla", valor: `unos ${con}`, activa: true },
  ];
  nota(
    0,
    "La regla deja que un lado sea más alto. ¿Cómo garantiza una altura baja? Pregúntalo al revés: ¿cuántos nodos necesita, como mínimo, un árbol de altura h? Con altura 0, uno.",
  );
  nota(1, "Con altura 1, dos: la raíz y un hijo.");
  nota(
    2,
    "Con altura 2, el árbol más torcido que la regla permite: un hijo de altura 1, en oro, y el otro un nivel más bajo. 1 + 2 + 1 = 4.",
  );
  nota(
    3,
    "Altura 3: el árbol anterior entero como hijo alto, y el de altura 1 como hijo bajo. 1 + 4 + 2 = 7.",
  );
  nota(
    4,
    `1 + ${m(3)} + ${m(2)} = ${m(4)}. Cada árbol es una raíz más los dos anteriores, como en la sucesión de Fibonacci.`,
    {
      predice: {
        enunciado: `N(3) = ${m(3)} y N(2) = ${m(2)}. ¿Cuánto da N(4)?`,
        respuesta: m(4),
        opciones: [9, 11, 12].map((v) => ({ valor: v, etiqueta: String(v) })),
        pista: "La raíz, más el árbol de altura 3, más el de altura 2.",
      },
    },
  );
  nota(
    5,
    `Altura 5: ${m(5)} nodos. Ningún árbol que cumpla la regla llega a altura 5 con menos.`,
  );
  nota(
    5,
    "Cada columna multiplica por algo más de 1,6: los nodos crecen de forma exponencial con la altura, aun en el árbol más torcido. Con 88 nodos, la altura no puede pasar de 8; un árbol perfecto tendría 6.",
    todo,
  );
  nota(
    5,
    "Dale la vuelta: si n crece exponencialmente con h, h crece como un logaritmo de n. La cuenta exacta da unos 1,44 log₂ n, en el peor caso.",
    { ...todo, cuentas: cuentas("1.000", "999", "14") },
  );
  nota(
    5,
    "Queda una pregunta: si una inserción rompe la regla, ¿cómo se arregla sin reconstruir el árbol?",
    { ...todo, cuentas: cuentas("1.000.000", "999.999", "28") },
  );
  return { avl: a, pasos };
}

function giro(): Guion {
  const a = new Avl([], { equilibra: false });
  const plano = (altA: number): Plano => ({
    clave: 40,
    izq: {
      clave: 20,
      izq: { clave: 10, sub: "A", alt: altA },
      der: { clave: 30, sub: "B", alt: 1 },
    },
    der: { clave: 50, sub: "C", alt: 1 },
  });
  a.plantar(plano(1));
  const pasos: Paso[] = [];
  const base = { puntero: true, rotulos: { 40: "x", 20: "y" } };
  const nota = (texto: string, e: Extra, b: Bloque = "rotarDer", l?: string) =>
    pasos.push(a.paso(texto, { ...base, linea: l, ...e }, b));
  const alto = (): Cuenta[] => [
    { nombre: "altura del árbol", valor: String(a.altura()), activa: true },
  ];
  nota(
    "Cada triángulo es un subárbol entero. A guarda las claves menores que 20, B las que están entre 20 y 40, C las mayores que 40. Por eso cada uno ocupa su tramo de la recta.",
    { cuentas: alto() },
  );
  a.plantar(plano(2));
  nota(
    "Una inserción cae en A, y A crece. El 40 queda con balance +2. Hay que subir el 20 sin desordenar la recta.",
    { cuentas: alto(), foco: 10, malos: [40] },
  );
  nota(
    "A sigue colgando del 20 y C sigue colgando del 40. Cambia el B: todo lo suyo es mayor que 20 y menor que 40, así que le sirve a los dos. Es el subárbol del medio.",
    {
      foco: 30,
      cuentas: alto(),
      predice: {
        enunciado:
          "para que el 20 suba, un triángulo debe cambiar de padre. Tócalo.",
        respuesta: 30,
        sobre: "nodo",
        pista: "Mira cuál queda entre el 20 y el 40 en la recta.",
      },
    },
  );
  nota(
    "Empieza. x es el nodo que baja, y el que sube.",
    { oro: [40, 20] },
    undefined,
    "y ← x.izquierdo",
  );
  const fija = a.foto();
  const parcial = (texto: string, e: Extra, linea: string) =>
    pasos.push({
      ...a.paso(texto, { ...base, linea, ...e }, "rotarDer"),
      foto: a.foto(fija),
    });
  a.apuntar(40, "izq", 30);
  parcial(
    "Primer enlace: el 40 suelta al 20 y apunta al B. Por un instante, dos enlaces llegan al B.",
    { foco: 30, enlaces: ["40:izq"], marcas: "no" },
    "x.izquierdo ← y.derecho",
  );
  a.apuntar(20, "der", 40);
  parcial(
    "Segundo enlace: el 20 suelta al B y apunta al 40.",
    { foco: 40, enlaces: ["20:der"], marcas: "no" },
    "y.derecho ← x",
  );
  a.apuntar(null, "izq", 20);
  nota(
    "Tercer enlace: el padre del 40 ahora apunta al 20. Mira el giro: el 20 sube, el 40 baja y ninguno se mueve de lado.",
    { foco: 20, enlaces: ["raiz"], lento: true, marcas: "no" },
    undefined,
    "devolver y",
  );
  nota(
    "En la recta nada cambió: A, 20, B, 40, C. Una rotación no compara claves: solo reordena enlaces.",
    { elegidas: [10, 20, 30, 40, 50], marcas: "no" },
  );
  const bajo = a.recalcular(40);
  nota(
    `Faltan las alturas, y el orden importa. Primero el que bajó: el 40 ahora depende de B y C, y mide ${bajo}.`,
    { foco: 40 },
    "altura",
    "altura(n)",
  );
  const subio = a.recalcular(20);
  nota(
    `Después el que subió, porque depende del 40: el 20 mide ${subio}. Es la altura que tenía el árbol antes de que A creciera, así que más arriba nadie nota nada.`,
    { foco: 20, cuentas: alto() },
    "altura",
    "altura(n)",
  );
  nota(
    "Por qué no se rompe nada: antes de rotar ya se sabía que A < 20 < B < 40 < C. Después, cada pieza sigue del lado correcto de cada nodo, y B cuelga de otro padre sin salir de su tramo.",
    { elegidas: [30] },
  );
  a.rotarAMano(20, "izq");
  nota(
    "El giro contrario es el espejo: rotar a la izquierda en el 20 lo deshace. Son tres asignaciones, aunque los triángulos guarden un millón de claves: O(1).",
    { foco: 40, lento: true, rotulos: { 20: "x", 40: "y" } },
    "rotarIzq",
    "devolver y",
  );
  return { avl: a, pasos };
}

function exterior(): Guion {
  const a = new Avl([30, 20]);
  const cuentas = contador(a);
  const pasos = [
    a.paso(
      "Ahora con números y dentro del algoritmo: tras colgar la hoja, se vuelve hacia la raíz actualizando alturas.",
      { cuentas: cuentas() },
    ),
    ...a.insertar(10, { preguntar: true, cuentas }),
  ];
  pasos.push(
    a.paso("El orden sigue siendo 10, 20, 30, y la altura bajó de 2 a 1.", {
      foco: a.idDe(20),
      elegidas: [10, 20, 30],
      cuentas: cuentas(),
    }),
    ...a.insertar(40, { breve: true, cuentas }),
    ...a.insertar(50, { breve: true, preguntar: true, cuentas }),
    a.paso(
      "El mismo caso al otro lado. Para reconocer una rotación en un antes y un después, mira qué nodo subió y a qué lado pasó el subárbol del medio.",
      { foco: a.idDe(40), cuentas: cuentas() },
    ),
  );
  return { avl: a, pasos };
}

function interior(): Guion {
  const a = new Avl([30, 10]);
  const cuentas = contador(a);
  const pasos = a.insertar(20, { preguntar: true, cuentas });
  const prueba = new Avl([30, 10, 20], { equilibra: false });
  const antes = prueba.foto();
  prueba.rotarAMano(30, "der");
  const intento = prueba.paso(
    "Prueba primero con una sola: rota a la derecha en el 30. El 20 cambia de lado y sigue en medio. Quedó inclinado al otro lado, con la misma altura: no arregló nada.",
    { foco: 10, lento: true, falla: true, malos: [10] },
    "rotarDer",
  );
  pasos.splice(
    pasos.findIndex((p) => p.rotacion),
    0,
    intento,
    {
      ...intento,
      texto: "Vuelve atrás. Hay que enderezar el zigzag antes de rotar el 30.",
      foto: antes,
      falla: false,
      malos: [30],
    },
  );
  pasos.push(
    a.paso(
      "Al final, el valor del medio queda arriba. Fácil de recordar: tras una rotación doble, sube el nieto.",
      { foco: a.idDe(20), cuentas: cuentas() },
    ),
    ...a.insertar(50, { breve: true, cuentas }),
    ...a.insertar(40, { breve: true, preguntar: true, cuentas }),
    a.paso(
      "El espejo: otra vez sube el nieto, el 40. Una regla para los cuatro casos: signos iguales, una rotación; signos opuestos, dos.",
      { foco: a.idDe(40), cuentas: cuentas() },
      "arreglar",
    ),
  );
  return { avl: a, pasos };
}

function siete(): Guion {
  const a = new Avl();
  const cuentas = (c: number) => (): readonly Cuenta[] => [
    { nombre: "inserta", valor: c ? String(c) : "·" },
    { nombre: "altura", valor: c ? String(a.altura()) : "·", activa: true },
    { nombre: "sin balance", valor: c ? String(c - 1) : "·" },
    { nombre: "rotaciones", valor: String(a.rotaciones) },
  ];
  const pasos = [
    a.paso(
      "El caso que destruía al árbol sin balance: 1 a 7, en orden. Mira las alturas subir por el camino y detenerse.",
      { cuentas: cuentas(0)() },
    ),
  ];
  for (let c = 1; c <= 7; c++)
    pasos.push(
      ...a.insertar(c, {
        breve: true,
        preguntar: c === 3 || c === 6,
        cuentas: cuentas(c),
      }),
    );
  pasos.push(
    a.paso(
      `Siete claves ordenadas dieron el árbol perfecto, con altura 2. Fueron ${a.rotaciones} rotaciones, una o ninguna por inserción. Cada inserción baja por un camino, O(log n), y hace como mucho dos rotaciones: buscar e insertar son O(log n) en el peor caso.`,
      { cuentas: cuentas(7)(), elegidas: [1, 2, 3, 4, 5, 6, 7] },
    ),
  );
  return { avl: a, pasos };
}

function error(e: Errores): Guion {
  const a = new Avl([], { errores: e });
  const cuentas = (): readonly Cuenta[] => [
    {
      nombre: "altura real",
      valor: a.n ? String(a.altura()) : "·",
      activa: true,
    },
    { nombre: "rotaciones", valor: String(a.rotaciones) },
  ];
  const pasos = [
    a.paso(
      e.sinAlturas
        ? "La misma rutina, pero rotar ya no recalcula las alturas. Los números en rojo guardan una altura que no es la real."
        : e.nodoEquivocado
          ? "La misma rutina, pero el caso de dentro recibe una sola rotación, en el nodo de arriba."
          : e.sinEnlazar
            ? "La misma rutina, pero la rotación devuelve el nodo que subió y nadie lo enlaza a su padre."
            : "La rutina correcta, con 1 a 7. Abajo tienes tres errores reales: activa uno y mira qué cambia.",
      { cuentas: cuentas() },
    ),
  ];
  for (const c of e.nodoEquivocado ? [30, 10, 20] : [1, 2, 3, 4, 5, 6, 7])
    pasos.push(...a.insertar(c, { breve: true, cuentas }));
  const f = a.foto();
  const rotos = a.rotos();
  const mal = a.mentiras();
  const uno = f.nodos.find((n) => n.clave === mal[0]);
  const perdidas = a.perdidas();
  const texto = perdidas.length
    ? `Se insertaron ${f.nodos.length} claves y solo se alcanzan ${f.nodos.length - perdidas.length}. Las claves ${perdidas.join(", ")} siguen en memoria, y ningún enlace llega a ellas.`
    : uno
      ? `Las alturas mienten: el ${uno.clave} dice ${uno.alt} y mide ${uno.real}. ${rotos.length ? `El ${rotos[0]} rompe la regla y nadie lo ve: la altura real es ${a.altura()}, no 2.` : "El balance se calcula mal, y las rotaciones llegan tarde o de más."}`
      : rotos.length
        ? `El zigzag quedó inclinado al otro lado y el ${rotos[0]} sigue roto. El programa cree que ya terminó.`
        : `Altura ${a.altura()} y todo en regla. Ahora activa un error.`;
  pasos.push(
    a.paso(texto, {
      cuentas: cuentas(),
      malos: f.nodos
        .filter((n) => [...rotos, ...mal, ...perdidas].includes(n.clave))
        .map((n) => n.id),
      falla: rotos.length + mal.length + perdidas.length > 0,
    }),
  );
  return { avl: a, pasos };
}

function parar(): Guion {
  const inicial = [50, 30, 70, 20, 40, 60, 80, 10];
  const a = new Avl(inicial);
  const cuentas = contador(a);
  const roto = new Avl([...inicial, 5], { equilibra: false });
  const rotos = roto.rotos();
  const veinte = a.idDe(20)!;
  return {
    avl: a,
    pasos: [
      a.paso("Un árbol en regla. Llega el 5, por el camino más largo.", {
        cuentas: cuentas(),
      }),
      roto.paso(
        `Con el 5 colgado, ${rotos.length} nodos del camino romperían la regla: ${rotos.join(", ")}. ¿Hay que arreglarlos todos?`,
        { foco: 5, marcas: "altura" },
      ),
      roto.paso(
        "Solo el más bajo, el 20: es el primero que encuentras al subir, y los otros dos están rotos por la altura que él les sumó.",
        {
          foco: veinte,
          malos: rotos.map((c) => roto.idDe(c)!),
          predice: {
            enunciado: "¿cuál de los tres arreglas? Tócalo.",
            respuesta: veinte,
            sobre: "nodo",
            pista: "Al volver hacia la raíz, ¿con cuál te encuentras primero?",
          },
        },
      ),
      ...a.insertar(5, { breve: true, cuentas }).slice(-2),
      a.paso(
        "Una rotación deja ese subárbol con la altura que tenía antes de insertar. Por eso una inserción termina con un solo arreglo, simple o doble.",
        { foco: a.idDe(10), cuentas: cuentas() },
      ),
    ],
  };
}

export function guionDe(c: Capitulo, e: Errores = {}): Guion {
  if (c === "error") return error(e);
  return { problema, regla, minimo, giro, exterior, interior, siete, parar }[
    c
  ]();
}

export function arbolLibre(e: Errores, equilibra: boolean): Guion {
  const a = new Avl([20, 10, 30], { errores: e, equilibra });
  return {
    avl: a,
    pasos: [
      a.paso(
        "El árbol es tuyo. Inserta claves, gira a mano, o apaga el balance automático y sostén la regla tú.",
      ),
    ],
  };
}
