import {
  Heap,
  alturaDe,
  hijos,
  lista,
  padre,
  ultimoPadre,
  unoAUno,
  type Codigo,
  type PasoHeap,
} from "./heap";

export type Capitulo =
  | "forma"
  | "nombres"
  | "cuenta"
  | "regla"
  | "juzgar"
  | "hermanos"
  | "buscar"
  | "push"
  | "correr"
  | "pop"
  | "malhijo"
  | "maximo"
  | "encadenar"
  | "construir"
  | "arriba"
  | "dos-caminos"
  | "niveles"
  | "tiempo"
  | "libre";

const con = (codigo: Codigo, pasos: readonly PasoHeap[]): PasoHeap[] =>
  pasos.map((p) => ({ ...p, codigo }));

const NUEVE = [1, 4, 2, 6, 5, 3, 8, 9, 7];

function guionForma(): PasoHeap[] {
  const h = new Heap({ valores: NUEVE, capacidad: 9 });
  const posiciones = (a: number, b: number) =>
    Array.from({ length: b - a }, (_, k) => a + k);
  return [
    h.paso(
      "inicio",
      "Nueve valores en un array, y un árbol por dibujar. Sigue a cada valor: sale de su celda y va a su lugar.",
      { enArbol: 0 },
    ),
    h.paso("nivel", "Uno arriba: el de la posición 0.", {
      enArbol: 1,
      marcadas: [0],
    }),
    h.paso(
      "nivel",
      "Dos debajo: las posiciones 1 y 2, de izquierda a derecha.",
      {
        enArbol: 3,
        marcadas: posiciones(1, 3),
      },
    ),
    h.paso("nivel", "Cuatro en la fila siguiente: de la 3 a la 6.", {
      enArbol: 7,
      marcadas: posiciones(3, 7),
    }),
    h.paso(
      "nivel",
      "La última fila no tiene que llenarse, pero se llena de izquierda a derecha.",
      { enArbol: 9, marcadas: posiciones(7, 9) },
    ),
    h.paso(
      "fin",
      "No hay huecos ni enlaces. Basta escribir los valores fila por fila: ese array es ese árbol.",
    ),
  ];
}

function guionNombres(): PasoHeap[] {
  const h = new Heap({ valores: NUEVE, capacidad: 9 });
  const nombre = (
    texto: string,
    marcadas: number[],
    etiquetas: { pos: number; texto: string }[],
  ) => h.paso("nombre", texto, { marcadas, etiquetas });
  return [
    nombre(
      "Cada valor, dibujado como un círculo, es un nodo.",
      [4],
      [{ pos: 4, texto: "nodo" }],
    ),
    nombre(
      "El nodo de arriba es la raíz: aquí, el 1.",
      [0],
      [{ pos: 0, texto: "raíz" }],
    ),
    nombre(
      "Los dos que cuelgan justo debajo de un nodo son sus hijos, y ese nodo es su padre.",
      [0, 1, 2],
      [
        { pos: 0, texto: "padre" },
        { pos: 1, texto: "hijo" },
        { pos: 2, texto: "hijo" },
      ],
    ),
    nombre(
      "Dos hijos del mismo padre son hermanos, como el 3 y el 8.",
      [5, 6],
      [
        { pos: 5, texto: "hermano" },
        { pos: 6, texto: "hermano" },
      ],
    ),
    nombre(
      "Un nodo sin hijos es una hoja, como el 3.",
      [5],
      [{ pos: 5, texto: "hoja" }],
    ),
    nombre(
      "Cada fila es un nivel, y la raíz está en el nivel 0. Esta es el nivel 2.",
      [3, 4, 5, 6],
      [],
    ),
    h.paso(
      "fin",
      "Un árbol con todas las filas llenas salvo quizá la última, que se llena de izquierda a derecha, se llama árbol binario completo.",
    ),
  ];
}

function guionCuenta(): PasoHeap[] {
  const h = new Heap({ valores: NUEVE, capacidad: 9 });
  const f = (sel: number, texto: string, extra: Partial<PasoHeap> = {}) =>
    h.paso("formula", texto, { sel, ...extra });
  return [
    f(
      0,
      "Sin enlaces, ¿cómo sabes quiénes son los hijos de una posición? Mira: los de la 0 son la 1 y la 2.",
    ),
    f(1, "Los de la 1 son la 3 y la 4."),
    f(
      2,
      "Los de la 2 son la 5 y la 6. Cada posición tiene delante a todas las anteriores con sus dos hijos.",
    ),
    f(3, "Por eso los hijos de i son 2i + 1 y 2i + 2.", {
      predice: {
        enunciado:
          "¿dónde está el hijo izquierdo de la posición 3? Toca su celda.",
        respuesta: 7,
        pista: "Haz la cuenta 2·3 + 1.",
      },
      toca: true,
    }),
    f(
      6,
      "La fórmula del padre es la misma al revés. El padre de 6 es (6 − 1) / 2 = 2,5, y al redondear hacia abajo da 2.",
    ),
    f(5, "El padre de 5 es (5 − 1) / 2 = 2. Las dos cuelgan de la posición 2."),
    f(
      8,
      "Si j vale 2i + 1 o 2i + 2, restarle 1 y dividir entre 2 siempre da i.",
      {
        predice: {
          enunciado: "¿cuál es el padre de la posición 8? Toca su celda.",
          respuesta: 3,
          pista: "Haz la cuenta (8 − 1) / 2 y redondea hacia abajo.",
        },
        toca: true,
      },
    ),
    h.paso(
      "formula",
      "Un error muy común: usar 2i y 2i + 1. Esas fórmulas son para arrays que se cuentan desde 1. Contando desde 0, la posición 0 sería hija de sí misma.",
      {
        marcadas: [0],
        mal: true,
        etiquetas: [{ pos: 0, texto: "2·0 = 0" }],
      },
    ),
    h.paso(
      "fin",
      "Toca cualquier nodo o celda: se iluminan su padre y sus hijos, con la cuenta que los encuentra.",
    ),
  ];
}

function guionRegla(): PasoHeap[] {
  const h = new Heap({ valores: NUEVE, capacidad: 9 });
  const pasos: PasoHeap[] = [];
  const revisadas: number[] = [];
  pasos.push(
    h.paso(
      "inicio",
      "Falta el orden a medias. La regla: cada padre es menor o igual que sus hijos. Compruébala en cada padre.",
    ),
  );
  for (let i = 0; i <= ultimoPadre(h.n); i++) {
    const kids = hijos(i, h.n);
    revisadas.push(...kids);
    pasos.push(
      h.paso(
        "regla",
        `El ${h.a[i]!.valor} es menor o igual que ${kids.map((c) => h.a[c]!.valor).join(" y ")}.`,
        { comparar: [i, ...kids], revisadas: [...revisadas] },
      ),
    );
  }
  let camino = [8];
  while (camino.at(-1)! > 0) camino = [...camino, padre(camino.at(-1)!)];
  pasos.push(
    h.paso(
      "regla",
      "Una regla que debe ser cierta siempre, entre una operación y la siguiente, se llama invariante. Esta es la del heap mínimo.",
      { revisadas: [...revisadas] },
    ),
    h.paso(
      "ver",
      "Desde cualquier nodo, subiendo de padre en padre, cada paso llega a un valor menor o igual. Todos los caminos terminan en la raíz.",
      { marcadas: camino, revisadas: [...revisadas] },
    ),
    h.paso(
      "ver",
      "Por eso la raíz es el menor de todos, y verlo cuesta O(1): es leer a[0].",
      { marcadas: [0], revisadas: [...revisadas] },
    ),
  );
  return pasos;
}

function guionJuzgar(): PasoHeap[] {
  const h = new Heap({ valores: [2, 5, 3, 9, 4, 6], capacidad: 6 });
  const sinRotas = { rotas: [] };
  return [
    h.paso(
      "inicio",
      "¿Este array es un heap? Se recorre cada posición con hijos y se compara con ellos.",
      sinRotas,
    ),
    h.paso("regla", "La posición 0 vale 2, y sus hijos, 5 y 3. Bien.", {
      ...sinRotas,
      comparar: [0, 1, 2],
      revisadas: [1, 2],
    }),
    h.paso(
      "regla",
      "La posición 1 vale 5. Sus hijos están en las posiciones 3 y 4 y valen 9 y 4. El 4 es menor que su padre.",
      {
        comparar: [1, 3, 4],
        predice: {
          enunciado: "¿qué hijo del 5 rompe la regla? Tócalo.",
          respuesta: 4,
          pista: "Compara el 5 con cada uno de sus dos hijos.",
        },
        toca: true,
        elegibles: [3, 4],
      },
    ),
    h.paso(
      "fin",
      "No es un heap, aunque el array parezca casi ordenado. Con un solo par roto basta.",
    ),
  ];
}

function guionHermanos(): PasoHeap[] {
  const h = new Heap({ valores: NUEVE, capacidad: 9 });
  const pasos: PasoHeap[] = [
    h.paso(
      "regla",
      "La regla solo compara a cada padre con sus hijos. Este heap es válido y no está ordenado. ¿Dónde quedó el segundo menor?",
      {
        predice: {
          enunciado:
            "¿dónde está el segundo menor de estos nueve valores? Tócalo.",
          respuesta: 2,
          pista: "Busca el 2.",
        },
        toca: true,
      },
    ),
    h.paso(
      "regla",
      "Está en el hijo derecho de la raíz, y a su hermano, el 4, nadie le exige ir después.",
      { marcadas: [2], etiquetas: [{ pos: 2, texto: "segundo" }] },
    ),
  ];
  h.colocar([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  pasos.push(
    h.paso(
      "regla",
      "Los mismos nueve valores, ordenados: el 2 pasó al hijo izquierdo. Sigue siendo un heap. Un array ordenado siempre lo es, pero un heap casi nunca está ordenado.",
      { marcadas: [1], etiquetas: [{ pos: 1, texto: "segundo" }] },
    ),
    h.paso(
      "fin",
      "El segundo menor siempre es un hijo de la raíz, y puede ser cualquiera de los dos. Tampoco se comparan nodos de ramas distintas.",
    ),
  );
  return pasos;
}

function guionBuscar(): PasoHeap[] {
  const h = new Heap({ valores: NUEVE, capacidad: 9 });
  const mirar = (texto: string, marcadas: number[], vistos: number) =>
    h.paso("busca", texto, {
      marcadas,
      tablero: [
        { nombre: "buscas", valor: "7" },
        { nombre: "nodos mirados", valor: String(vistos), activa: true },
        { nombre: "ramas descartadas", valor: "0" },
      ],
    });
  return [
    mirar(
      "En un árbol de búsqueda, lo menor va a la izquierda y lo mayor a la derecha, y buscar sigue un solo camino. Aquí buscas el 7.",
      [],
      0,
    ),
    mirar(
      "Miras la raíz y ves un 1. Eso solo dice que el 7 puede estar abajo, en cualquier rama.",
      [0],
      1,
    ),
    mirar(
      "El 4 y el 2 son menores que 7, así que no descartas ninguno. No sabes por cuál bajar.",
      [1, 2],
      3,
    ),
    mirar(
      "La fila siguiente tampoco lo tiene. El 8 sí te ahorra mirar debajo de él, pero aquí no hay nada.",
      [3, 4, 5, 6],
      7,
    ),
    mirar(
      "Aparece en la última posición: miraste los nueve. Buscar un valor cuesta O(n) en el peor caso.",
      [7, 8],
      9,
    ),
  ];
}

function guionPush(): PasoHeap[] {
  const a = new Heap({ valores: [3, 6, 5, 9, 8] });
  const b = new Heap({ valores: [2, 5, 3, 9, 7, 6], base: 50 });
  return con("push", [
    a.paso(
      "inicio",
      "Llega un valor y hay que guardarlo. Después de cada operación, el array debe seguir siendo un árbol completo y cumplir la regla, moviendo pocos valores.",
    ),
    ...a.push(4, { predecir: true }),
    a.paso(
      "para",
      `Quedó ${lista(a.a)}. El valor nuevo no tiene por qué llegar a la raíz: sube solo lo que haga falta.`,
    ),
    b.paso("inicio", `Otro heap: ${lista(b.a)}. Ahora haces push(1).`),
    ...b.push(1, { predecir: true }),
    b.paso(
      "fin",
      `Hizo ${b.intercambios} intercambios: uno por nivel, como mucho unos log₂ n. Los valores que movió bajaron un nivel y el resto no se tocó.`,
      { marcadas: [2, 6] },
    ),
  ]);
}

function guionCorrer(): PasoHeap[] {
  const h = new Heap({ valores: [1, 4, 2, 6, 5, 3, 7], capacidad: 7 });
  const inicio = h.paso(
    "inicio",
    "pop saca la raíz y hay que decidir quién ocupa su lugar. Una idea tentadora: correr todos los valores una posición a la izquierda.",
  );
  const movidos = h.correr();
  return con("correr", [
    inicio,
    h.paso(
      "corre",
      `Se movieron ${movidos} valores, casi todos. Y mira el árbol: cada valor cambió de padre.`,
      {
        tablero: [
          { nombre: "valores movidos", valor: String(movidos), activa: true },
          { nombre: "pares rotos", valor: String(h.rotas().length) },
        ],
      },
    ),
    h.paso(
      "fin",
      `No sirve por dos razones: mueve n valores y rompe la regla. El ${h.a[0]!.valor} quedó encima de un valor menor que él.`,
      { mal: true },
    ),
  ]);
}

function guionPop(): PasoHeap[] {
  const h = new Heap({ valores: [1, 4, 2, 6, 5, 3, 7], capacidad: 7 });
  const inicio = h.paso(
    "inicio",
    `pop() devuelve el menor, que está en la raíz. Heap: ${lista(h.a)}.`,
    { marcadas: [0] },
  );
  return con("pop", [
    inicio,
    ...h.pop({ predecir: true }),
    h.paso(
      "fin",
      `Bajar da como mucho un paso por nivel: aquí hizo ${h.intercambios} intercambios. Se baja al final, con la longitud nueva: si no, el valor movido seguiría contando como hijo de alguien.`,
    ),
  ]);
}

function guionMalHijo(): PasoHeap[] {
  const h = new Heap({
    valores: [1, 4, 2, 6, 5, 3, 7],
    capacidad: 7,
    hijoEquivocado: true,
  });
  const inicio = h.paso(
    "inicio",
    "El mismo pop, con un cambio: este código sube al hijo mayor. Mira la regla.",
  );
  const pasos = h.pop();
  return con("malhijo", [
    inicio,
    ...pasos,
    h.paso(
      "fin",
      `Terminó con ${lista(h.a)}, y el ${h.a[0]!.valor} quedó encima del ${h.a[2]!.valor}. El hijo que sube queda como padre del otro: por eso debe ser el menor. El próximo pop devolvería el ${h.a[0]!.valor}, que no es el menor.`,
      { mal: true },
    ),
  ]);
}

function guionMaximo(): PasoHeap[] {
  const h = new Heap({
    valores: [1, 7, 5, 3, 6],
    sentido: "max",
    capacidad: 7,
  });
  const inicio = h.paso(
    "inicio",
    "Un heap máximo invierte la regla: cada padre es mayor o igual que sus hijos, y el mayor está en la raíz. Aquí solo la raíz está mal.",
  );
  const baja = h.bajarDesde(0, true);
  const quedo = h.paso(
    "fin",
    `Quedó ${lista(h.a)}. Al bajar se elige el hijo mayor, porque es el que debe quedar arriba. Con esa frase no hay que memorizar dos reglas.`,
    { marcadas: [0] },
  );
  return con("maximo", [
    inicio,
    ...baja,
    quedo,
    ...h.push(9, { predecir: true }),
    h.paso("fin", "Subir también es igual, con la comparación al revés.", {
      marcadas: [0],
    }),
  ]);
}

function guionEncadenar(): PasoHeap[] {
  const h = new Heap({ valores: [2, 4, 3], capacidad: 4 });
  const inicio = h.paso(
    "inicio",
    `Las operaciones se suceden: el resultado de una es el punto de partida de la siguiente. Heap: ${lista(h.a)}, en un array con 4 sitios.`,
  );
  const sube = h.push(1, { predecir: true });
  const saca = h.pop();
  h.push(5);
  const lleno = h.paso(
    "fin",
    "push(5) llena el array. Haz push(6): ya no cabe.",
  );
  const seis = h.push(6);
  return con("push", [
    inicio,
    ...sube,
    ...con("pop", saca),
    lleno,
    ...seis,
    h.paso(
      "fin",
      `Si el array se duplica al crecer, esas ${h.copias} copias se reparten entre muchas operaciones: push queda en O(log n) amortizado.`,
    ),
  ]);
}

function guionConstruir(): PasoHeap[] {
  const h = new Heap({ valores: [9, 7, 8, 5, 6, 2, 3], capacidad: 7 });
  const inicio = h.paso(
    "inicio",
    `Un array de 7 valores sin ningún orden: ${lista(h.a)}. Se arregla donde ya está, sin sacar ni volver a meter nada.`,
    { rotas: [] },
  );
  const pasos = h.construir({ predecirInicio: true, predecirHijo: true });
  return con("construir", [
    inicio,
    ...pasos.map((p) => ({ ...p, rotas: [] })),
    h.paso(
      "fin",
      "Fíjate en el 9: bajó dos niveles. Quien lo baja solo uno deja el array roto, porque el 9 seguiría encima del 3.",
      { marcadas: [6] },
    ),
  ]);
}

function guionArriba(): PasoHeap[] {
  const h = new Heap({ valores: [9, 7, 8, 5, 6, 2, 3], capacidad: 7 });
  const pasos: PasoHeap[] = [
    h.paso(
      "inicio",
      "¿Y si empiezas por la raíz? Bajar asume que debajo todo está en regla. Aquí debajo hay un desorden.",
      { rotas: [] },
    ),
  ];
  for (let i = 0; i <= ultimoPadre(h.n); i++) {
    pasos.push(
      h.paso("toma", `Bajar la posición ${i}, que vale ${h.a[i]!.valor}.`, {
        marcadas: [i],
        rotas: [],
      }),
      ...h.bajarDesde(i).map((p) => ({ ...p, rotas: [] })),
    );
  }
  pasos.push(
    h.paso(
      "fin",
      `Terminó con ${lista(h.a)} y la raíz es el ${h.a[0]!.valor}, no el 2. El 2 estaba en el fondo y se quedó abajo: nadie volvió a mirar arriba.`,
      { mal: true },
    ),
  );
  return con("arriba", pasos);
}

function guionDosCaminos(): PasoHeap[] {
  const valores = [8, 3, 6, 4, 1, 5];
  const h = new Heap({ valores, capacidad: 6 });
  const inicio = h.paso(
    "inicio",
    `Otro ejemplo, con n par: ${lista(h.a)}. La última posición con hijos, la 2, tiene un solo hijo.`,
    { rotas: [] },
  );
  const pasos = h.construir();
  const bajando = h.intercambios;
  const otro = unoAUno(valores);
  const tablero = [
    { nombre: "bajando", valor: `${bajando} intercambios` },
    {
      nombre: "push uno a uno",
      valor: `${otro.intercambios} intercambios`,
      activa: true,
    },
  ];
  h.colocar(otro.valores());
  return con("construir", [
    inicio,
    ...pasos.map((p) => (p.rotas.length ? { ...p, rotas: [] } : p)),
    h.paso(
      "fin",
      `Con push uno a uno, los mismos valores dan otro array: ${lista(h.a)}. Los dos son heaps válidos, porque la regla no fija un único array.`,
      { tablero, revisadas: [1, 2, 3, 4, 5] },
    ),
  ]);
}

function guionNiveles(): PasoHeap[] {
  const n = 15;
  const valores = Array.from({ length: n }, (_, k) => n - k);
  const h = new Heap({ valores, capacidad: n });
  const pasos: PasoHeap[] = [];
  let acumulado = 0;
  for (let nivel = 3; nivel >= 0; nivel--) {
    const marcadas = Array.from(
      { length: 2 ** nivel },
      (_, k) => 2 ** nivel - 1 + k,
    );
    const bajan = alturaDe(marcadas[0]!, n);
    const total = marcadas.length * bajan;
    acumulado += total;
    pasos.push(
      h.paso(
        "nivel",
        bajan === 0
          ? `Nivel ${nivel}: ${marcadas.length} hojas, más de la mitad de los nodos, y ninguna puede bajar.`
          : `Nivel ${nivel}: ${marcadas.length} ${marcadas.length === 1 ? "nodo puede" : "nodos pueden"} bajar ${bajan} ${bajan === 1 ? "nivel" : "niveles"}.`,
        {
          marcadas,
          rotas: [],
          tablero: [
            { nombre: "nodos", valor: String(marcadas.length) },
            { nombre: "bajan como mucho", valor: String(bajan) },
            {
              nombre: "este nivel",
              valor: `${marcadas.length} × ${bajan} = ${total}`,
            },
            { nombre: "suma", valor: String(acumulado), activa: true },
          ],
        },
      ),
    );
  }
  const real = new Heap({ valores, capacidad: n, mudo: true });
  real.construir();
  const empujado = unoAUno(valores);
  pasos.push(
    h.paso(
      "fin",
      `El máximo es ${acumulado} intercambios, menos que n = ${n}: casi todos los nodos están cerca del fondo y bajan poco. Con push uno a uno es al revés: la mitad entra en el último nivel, justo los que más pueden subir. Con este array hizo ${empujado.intercambios}.`,
      {
        rotas: [],
        tablero: [
          {
            nombre: "bajando, medido",
            valor: String(real.intercambios),
            activa: true,
          },
          {
            nombre: "push uno a uno, medido",
            valor: String(empujado.intercambios),
          },
          { nombre: "valores", valor: String(n) },
        ],
      },
    ),
  );
  pasos[3] = {
    ...pasos[3]!,
    predice: {
      enunciado: `¿cuántos intercambios como máximo, sumando los cuatro niveles?`,
      respuesta: acumulado,
      opciones: [11, 15, 32].map((v) => ({ valor: v, etiqueta: String(v) })),
      pista:
        "Suma nodos por lo que pueden bajar: 8 × 0 + 4 × 1 + 2 × 2 + 1 × 3.",
    },
  };
  return con("construir", pasos);
}

function guionTiempo(): PasoHeap[] {
  const h = new Heap({ capacidad: 7 });
  const alta = (segundos: number) => {
    h.push(segundos);
    const pos = h.a.findIndex((p) => p?.valor === segundos);
    return h.paso(
      "escribe",
      `Un temporizador vence en el segundo ${segundos}.`,
      {
        marcadas: [pos],
      },
    );
  };
  const vence = () => {
    const v = h.a[0]!.valor;
    h.pop();
    return h.paso(
      "devuelve",
      `Toca atender el primero que vence: pop devuelve el ${v}. Nadie tuvo que mirar los demás.`,
    );
  };
  return con("tiempo", [
    h.paso(
      "inicio",
      "Un servidor con muchos temporizadores pendientes necesita saber cuál vence primero. La hora de vencimiento hace de prioridad.",
    ),
    alta(30),
    alta(5),
    alta(12),
    alta(60),
    vence(),
    alta(8),
    vence(),
    h.paso(
      "fin",
      `Quedan ${lista(h.a)}. El bucle duerme hasta el ${h.a[0]!.valor}: ver() le dice cuánto, sin recorrer nada.`,
      { marcadas: [0] },
    ),
  ]);
}

const GUIONES: Record<Exclude<Capitulo, "libre">, () => PasoHeap[]> = {
  forma: () => con("formulas", guionForma()),
  nombres: () => con("formulas", guionNombres()),
  cuenta: () => con("formulas", guionCuenta()),
  regla: () => con("regla", guionRegla()),
  juzgar: () => con("regla", guionJuzgar()),
  hermanos: () => con("regla", guionHermanos()),
  buscar: () => con("buscar", guionBuscar()),
  push: guionPush,
  correr: guionCorrer,
  pop: guionPop,
  malhijo: guionMalHijo,
  maximo: guionMaximo,
  encadenar: guionEncadenar,
  construir: guionConstruir,
  arriba: guionArriba,
  "dos-caminos": guionDosCaminos,
  niveles: guionNiveles,
  tiempo: guionTiempo,
};

export const guionHeap = (c: Exclude<Capitulo, "libre">) => GUIONES[c]();
