import { opciones, type Dato } from "./crecimiento-tipos";
import {
  Almacen,
  arbolDe,
  leerPorRegistro,
  medirCamino,
  medirMemoria,
  type Par,
} from "./persistente";
import {
  conCodigo,
  fotoDe,
  lineas,
  num,
  rotuloDe,
  type OpcionesFoto,
  type PasoP,
  type Tono,
} from "./persistente-foto";

export const CUENTAS: readonly Par[] = [
  [8, 40],
  [3, 25],
  [10, 15],
  [1, 30],
  [6, 50],
];

const total = (a: Almacen, raiz: number) =>
  a.contenido(raiz).reduce((s, [, v]) => s + v, 0);

const tonos = (ids: readonly number[], tono: Tono = "foco") =>
  Object.fromEntries(ids.map((id) => [id, tono])) as Record<number, Tono>;

export const INSERTAR = [
  "función insertar(n, x):   # raíz nueva",
  "    si n es nada: devolver Nodo(x)",
  "    si x < n.clave:",
  "        devolver Nodo(n.clave, insertar(n.izq, x), n.der)",
  "    si x > n.clave:",
  "        devolver Nodo(n.clave, n.izq, insertar(n.der, x))",
  "    devolver n            # ya estaba",
];

export const CAMBIAR = [
  "función cambiar(n, x, valor):   # raíz nueva",
  "    si x = n.clave: devolver Nodo(x, valor, n.izq, n.der)",
  "    si x < n.clave:",
  "        devolver Nodo(n.clave, cambiar(n.izq, x, valor), n.der)",
  "    devolver Nodo(n.clave, n.izq, cambiar(n.der, x, valor))",
];

const SUMAR = [
  "función sumar(n):    # en orden de cuenta",
  "    si n es nada: devolver 0",
  "    devolver sumar(n.izq) + n.valor + sumar(n.der)",
];

const COPIAR_TODO = [
  "función copiar_todo(n):",
  "    si n es nada: devolver nada",
  "    devolver Nodo(n.clave, n.valor,",
  "                  copiar_todo(n.izq),",
  "                  copiar_todo(n.der))",
];

const EFIMERO = [
  "a ← árbol con 8, 3, 10, 1, 6",
  "copia ← a     # la misma raíz, otra etiqueta",
  "insertar(a, 7)",
  "buscar(copia, 7)     # sí está",
];

const COPIADO = [
  "a ← árbol con 8, 3, 10, 1, 6",
  "copia ← copiar_todo(a)   # 5 nodos nuevos",
  "insertar(a, 7)",
  "buscar(copia, 7)         # no está",
];

export function guionProblema(): PasoP[] {
  const a = new Almacen();
  const raiz = arbolDe(a, CUENTAS);
  const v = (extra: Partial<OpcionesFoto> = {}) =>
    fotoDe(a, { raices: [{ etiqueta: "hoy", nodo: raiz }], ...extra });
  const seis = a.camino(raiz, 6).at(-1)!;
  const pasos: PasoP[] = [
    {
      texto:
        "Este árbol guarda cinco cuentas. El número grande es la cuenta y el pequeño, su saldo. Menores a la izquierda, mayores a la derecha.",
      foto: v(),
      datos: [
        { nombre: "cuentas", valor: "5" },
        { nombre: "dinero en total", valor: String(total(a, raiz)) },
      ],
      codigo: lineas(SUMAR),
    },
  ];
  a.escribirEnSitio(raiz, 6, 20);
  pasos.push({
    texto: "Te equivocas: escribes 20 en la cuenta 6, que tenía 50.",
    foto: v({ tonos: tonos([seis], "mal") }),
    datos: [{ nombre: "cuenta 6", valor: "20", activa: true }],
    codigo: lineas(SUMAR),
  });
  pasos.push({
    texto:
      "De ningún lado: el 50 se perdió al escribir encima. Lo mismo le pasa a un editor que quiere deshacer, y a quien pide el saldo de ayer para un historial: el árbol solo sabe cómo está hoy.",
    predice: {
      enunciado: "Quieres deshacer. ¿De dónde sale el 50?",
      respuesta: "nada",
      opciones: [
        { valor: "nodo", etiqueta: "Lo guarda el nodo" },
        { valor: "nada", etiqueta: "De ningún lado" },
      ],
      pista: "Mira el nodo 6: solo tiene sitio para un saldo.",
    },
    foto: v({ tonos: tonos([seis], "mal") }),
    datos: [
      { nombre: "deshacer", valor: "imposible", activa: true },
      { nombre: "historial", valor: "imposible", activa: true },
    ],
    codigo: lineas(SUMAR),
  });

  const b = new Almacen();
  const r = arbolDe(b, CUENTAS);
  const lecturas = b.leerConEscritor(r, 1, () => {
    b.escribirEnSitio(r, 1, 20);
    b.escribirEnSitio(r, 10, 25);
  });
  const antes = new Almacen();
  const r0 = arbolDe(antes, CUENTAS);
  const ids0 = antes.enOrden(r0);
  pasos.push({
    texto:
      "Ahora dos personas a la vez. Un lector suma todos los saldos, cuenta por cuenta. Empieza por la cuenta 1 y lee 30.",
    foto: fotoDe(antes, {
      raices: [{ etiqueta: "hoy", nodo: r0 }],
      marca: ids0[0]!,
      tonos: tonos([ids0[0]!]),
    }),
    datos: [
      { nombre: "total del lector", valor: "30", activa: true },
      { nombre: "dinero real", valor: "160" },
    ],
    codigo: lineas(SUMAR, 2),
  });
  const ids = b.enOrden(r);
  const lector = (k: number): Dato[] => [
    {
      nombre: "total del lector",
      valor: String(lecturas[k]!.total),
      activa: true,
    },
    { nombre: "dinero real", valor: "160" },
  ];
  pasos.push({
    texto:
      "Justo ahora alguien pasa 10 de la cuenta 1 a la 10, escribiendo en los nodos. El dinero total no cambia: siguen siendo 160.",
    foto: fotoDe(b, {
      raices: [{ etiqueta: "hoy", nodo: r }],
      marca: ids[0]!,
      tonos: tonos([ids[0]!, ids[4]!], "mal"),
    }),
    datos: [
      { nombre: "total del lector", valor: "30", activa: true },
      { nombre: "dinero real", valor: "160" },
    ],
    codigo: lineas(SUMAR, 2),
  });
  pasos.push({
    texto: "Síguelo cuenta por cuenta.",
    predice: {
      enunciado:
        "El lector ya contó el 30 de antes. ¿Qué total le dará al final?",
      respuesta: lecturas.at(-1)!.total,
      opciones: opciones([150, 160, 170]),
      pista:
        "Ya contó los 30 de la cuenta 1, pero la cuenta 10 ya tiene 10 más.",
    },
    foto: fotoDe(b, {
      raices: [{ etiqueta: "hoy", nodo: r }],
      marca: ids[0]!,
      tonos: tonos([ids[0]!, ids[4]!], "mal"),
    }),
    datos: [
      { nombre: "total del lector", valor: "30", activa: true },
      { nombre: "dinero real", valor: "160" },
    ],
    codigo: lineas(SUMAR, 2),
  });
  for (let k = 1; k < lecturas.length; k++) {
    const l = lecturas[k]!;
    const clave = b.nodo(l.id).clave;
    pasos.push({
      texto:
        k === lecturas.length - 1
          ? `Lee ${l.valor} de la cuenta ${clave}. Le da ${l.total}: 10 que nunca existieron, porque vio la mitad del cambio.`
          : `Lee ${l.valor} de la cuenta ${clave}.`,
      foto: fotoDe(b, {
        raices: [{ etiqueta: "hoy", nodo: r }],
        marca: l.id,
        tonos: tonos([l.id]),
      }),
      datos: lector(k),
      codigo: lineas(SUMAR, 2),
    });
  }
  pasos.push({
    texto:
      "Deshacer, historial y lectores piden lo mismo: que la versión anterior siga ahí, sin cambiar, mientras se crea la nueva.",
    foto: fotoDe(b, { raices: [{ etiqueta: "hoy", nodo: r }] }),
    tarjetas: [
      { titulo: "Deshacer", filas: [["necesita", "el saldo de antes"]] },
      { titulo: "Historial", filas: [["necesita", "el árbol de ayer"]] },
      { titulo: "Lector", filas: [["necesita", "un árbol quieto"]] },
    ],
    codigo: lineas(SUMAR),
  });
  return pasos;
}

export function guionSitio(error: boolean): PasoP[] {
  const a = new Almacen();
  const raiz = arbolDe(a, CUENTAS);
  const inicial = lineas(error ? EFIMERO : COPIADO, 0);
  const pasos: PasoP[] = [
    {
      texto: "Quieres guardar el árbol antes de tocarlo. Lo normal es esto.",
      foto: fotoDe(a, {
        raices: [{ etiqueta: "a", nodo: raiz }],
        conValor: false,
      }),
      codigo: inicial,
    },
  ];
  if (error) {
    const raices = [
      { etiqueta: "a", nodo: raiz },
      { etiqueta: "copia", nodo: raiz },
    ];
    pasos.push({
      texto:
        "copia ← a no copió ningún nodo: es otra etiqueta sobre la misma raíz.",
      foto: fotoDe(a, { raices, conValor: false, tonos: tonos([raiz]) }),
      datos: [{ nombre: "nodos copiados", valor: "0", activa: true }],
      codigo: lineas(EFIMERO, 1),
    });
    a.insertarEnSitio(raiz, 7, 0);
    const siete = a.camino(raiz, 7).at(-1)!;
    const seis = a.camino(raiz, 6).at(-1)!;
    pasos.push({
      texto: "Insertas 7 por a. El nodo 6 recibe un hijo: se escribe en él.",
      foto: fotoDe(a, {
        raices,
        conValor: false,
        tonos: { ...tonos([seis], "mal"), ...tonos([siete]) },
      }),
      codigo: lineas(EFIMERO, 2),
    });
    pasos.push({
      texto: "Sigue a copia desde su raíz.",
      predice: {
        enunciado: "¿Encontrará copia el 7?",
        respuesta: "si",
        opciones: [
          { valor: "si", etiqueta: "Sí" },
          { valor: "no", etiqueta: "No" },
        ],
        pista: "Las dos etiquetas llegan a los mismos nodos.",
      },
      foto: fotoDe(a, { raices, conValor: false }),
      codigo: lineas(EFIMERO, 3),
    });
    const ruta = a.buscar(raiz, 7).visitados;
    ruta.forEach((id, k) => {
      const ultimo = k === ruta.length - 1;
      pasos.push({
        texto: ultimo
          ? "copia lo encuentra. Una estructura así, donde cambiarla borra su pasado, se llama efímera."
          : `copia baja por ${a.nodo(id).clave}.`,
        foto: fotoDe(a, {
          raices,
          conValor: false,
          marca: id,
          tonos: tonos([id], ultimo ? "mal" : "foco"),
        }),
        datos: [
          {
            nombre: "buscar(copia, 7)",
            valor: ultimo ? "sí está" : "…",
            activa: ultimo,
          },
        ],
        codigo: lineas(EFIMERO, 3),
      });
    });
    pasos.push({
      texto:
        "La versión vieja cambió sin que nadie la tocara. Quita el error del interruptor y mira qué cuesta evitarlo.",
      foto: fotoDe(a, { raices, conValor: false }),
      codigo: lineas(EFIMERO),
    });
    return pasos;
  }
  const copia = a.clonar(raiz)!;
  a.retener(copia);
  const raices = [
    { etiqueta: "a", nodo: raiz },
    { etiqueta: "copia", nodo: copia },
  ];
  pasos.push({
    texto: "Ahora copia es un árbol entero nuevo: un nodo nuevo por cada nodo.",
    foto: fotoDe(a, {
      raices,
      conValor: false,
      tonos: tonos([...a.alcanzables(copia)]),
    }),
    datos: [{ nombre: "nodos copiados", valor: "5", activa: true }],
    codigo: lineas(COPIADO, 1),
  });
  a.insertarEnSitio(raiz, 7, 0);
  const b = a.buscar(copia, 7);
  pasos.push({
    texto: "Insertas 7 por a. Solo su árbol recibe el nodo.",
    foto: fotoDe(a, {
      raices,
      conValor: false,
      tonos: tonos([a.camino(raiz, 7).at(-1)!]),
    }),
    datos: [{ nombre: "nodos copiados", valor: "5" }],
    codigo: lineas(COPIADO, 2),
  });
  pasos.push({
    texto:
      "copia baja por sus propios nodos y el 7 no está: la versión vieja sigue valiendo. Funciona, pero costó 5 nodos por un solo cambio.",
    foto: fotoDe(a, {
      raices,
      conValor: false,
      marca: b.visitados.at(-1)!,
      tonos: tonos([...b.visitados]),
    }),
    datos: [
      { nombre: "buscar(copia, 7)", valor: "no está", activa: true },
      { nombre: "nodos copiados", valor: "5" },
    ],
    codigo: lineas(COPIADO, 3),
  });
  return pasos;
}

const MILLON = 1_000_000;

export const guionObvios = () => conCodigo(pasosObvios(), COPIAR_TODO);

function pasosObvios(): PasoP[] {
  const a = new Almacen();
  const v1 = arbolDe(a, CUENTAS);
  const v2 = a.clonar(v1)!;
  a.retener(v2);
  a.escribirEnSitio(v2, 6, 20);
  const seisNuevo = a.camino(v2, 6).at(-1)!;
  const v3 = a.clonar(v2)!;
  a.retener(v3);
  a.escribirEnSitio(v3, 10, 25);
  const diez = a.camino(v3, 10).at(-1)!;
  const raices = [
    { etiqueta: "v1", nodo: v1 },
    { etiqueta: "v2", nodo: v2 },
    { etiqueta: "v3", nodo: v3 },
  ];

  const cambios: Par[] = Array.from({ length: 500 }, (_, k) => [
    (k % 1023) + 1,
    k,
  ]);
  const base: Par[] = Array.from({ length: 1023 }, (_, k) => [k + 1, 0]);
  const vieja = leerPorRegistro(base, cambios, 500);

  const camino = [
    {
      titulo: "Copiar todo",
      filas: [
        ["crear una versión", `${num(MILLON)} nodos`],
        ["leer una vieja", "como la última"],
        ["mil versiones", `${num(MILLON * 1000)} nodos`],
      ],
    },
  ] as const;

  return [
    {
      texto:
        "Primer camino: copiar todo en cada cambio. Tres versiones de cinco cuentas son 15 nodos, y entre una y otra solo cambió un saldo.",
      foto: fotoDe(a, { raices }),
      datos: [
        { nombre: "nodos en memoria", valor: String(a.vivos), activa: true },
      ],
    },
    {
      texto: "Uno solo: el saldo de la cuenta 6.",
      predice: {
        enunciado: "¿Cuántos de los 5 nodos son distintos entre v1 y v2?",
        respuesta: a.comparar(v1, v2).distintas.length,
        opciones: opciones([1, 3, 5]),
        pista: "Solo cambió el saldo de la cuenta 6.",
      },
      foto: fotoDe(a, { raices }),
    },
    {
      texto:
        "Los otros nodos son iguales y están repetidos. Copiar todo es O(n) por versión: el trabajo crece con el número de nodos, n. Con un millón de nodos y mil versiones no cabe.",
      foto: fotoDe(a, {
        raices,
        tonos: tonos([seisNuevo, diez]),
      }),
      tarjetas: camino,
    },
    {
      texto: `Segundo camino: guardar el estado inicial y la lista de cambios. Ocupa poco, pero leer una versión vieja obliga a repetirlos. Con 500 cambios, leer la versión 500 aplicó ${vieja.aplicados}.`,
      tarjetas: [
        ...camino,
        {
          titulo: "Registro de cambios",
          activa: true,
          filas: [
            ["crear una versión", "1 línea"],
            ["leer la versión 500", `${vieja.aplicados} cambios`],
            ["mil versiones", "mil líneas"],
          ],
        },
      ],
    },
    {
      texto:
        "Queremos lo mejor de los dos: leer cualquier versión tan rápido como la última, y crear una versión casi gratis. Como casi nada cambia, lo que no cambió se puede compartir.",
      tarjetas: [
        ...camino,
        {
          titulo: "Registro de cambios",
          filas: [
            ["crear una versión", "1 línea"],
            ["leer la versión 500", `${vieja.aplicados} cambios`],
            ["mil versiones", "mil líneas"],
          ],
        },
        {
          titulo: "Lo que buscamos",
          activa: true,
          filas: [
            ["crear una versión", "unos pocos nodos"],
            ["leer una vieja", "como la última"],
            ["mil versiones", "unos pocos miles"],
          ],
        },
      ],
    },
  ];
}

export function guionCamino(): PasoP[] {
  const a = new Almacen();
  const v1 = arbolDe(a, CUENTAS);
  const uno = fotoDe(a, { raices: [{ etiqueta: "v1", nodo: v1 }] });
  const op = a.cambiar(v1, 6, 20);
  const [seis, tres] = op.creados as [number, number];
  const ruta = op.camino;
  const conteo = (nuevos: number): Dato[] => [
    { nombre: "nuevos", valor: String(nuevos), activa: true },
    { nombre: "copia total", valor: "5" },
  ];
  const parcial = (visibles: readonly number[], foco: number[], extra = {}) =>
    fotoDe(a, {
      raices: [{ etiqueta: "v1", nodo: v1 }],
      fantasmas: [op.raiz],
      ocultos: new Set(op.creados.filter((c) => !visibles.includes(c))),
      tonos: tonos(foco),
      ...extra,
    });
  const pasos: PasoP[] = [
    {
      texto:
        "Vuelve al error de antes: la cuenta 6 debe pasar de 50 a 20, sin perder el 50. Este es v1, la versión que hay que conservar.",
      foto: uno,
      datos: conteo(0),
      codigo: lineas(CAMBIAR),
    },
    {
      texto:
        "Para llegar al 6 se baja por 8 y por 3. El 8 apunta al 3 y el 3 apunta al 6.",
      foto: fotoDe(a, {
        raices: [{ etiqueta: "v1", nodo: v1 }],
        tonos: tonos([...ruta]),
      }),
      datos: conteo(0),
      codigo: lineas(CAMBIAR, 3),
    },
    {
      texto:
        "No se puede escribir en el 6: v1 lo usa. Hay que crear un nodo nuevo. Pero el 3 apunta al 6 viejo, y tampoco se puede tocar.",
      foto: fotoDe(a, {
        raices: [{ etiqueta: "v1", nodo: v1 }],
        tonos: tonos([...ruta]),
      }),
      datos: conteo(0),
      codigo: lineas(CAMBIAR, 1),
    },
    {
      texto:
        "Tres: cada copia obliga a copiar a su padre, hasta la raíz. Nada más.",
      predice: {
        enunciado: "¿Cuántos nodos nuevos necesita la versión nueva?",
        respuesta: op.creados.length,
        opciones: opciones([1, 3, 5]),
        pista:
          "Un nodo nuevo necesita que su padre apunte a él, y el padre tampoco se puede tocar.",
      },
      foto: fotoDe(a, {
        raices: [{ etiqueta: "v1", nodo: v1 }],
        tonos: tonos([...ruta]),
      }),
      datos: conteo(0),
      codigo: lineas(CAMBIAR, 1),
    },
    {
      texto:
        "Primero 6': igual que el 6, con saldo 20. Todavía nadie lo apunta.",
      foto: parcial([seis], [seis]),
      datos: conteo(1),
      codigo: lineas(CAMBIAR, 1),
    },
    {
      texto:
        "Luego 3': igual que el 3, pero a la derecha apunta a 6'. A la izquierda apunta al mismo 1, sin copiarlo.",
      foto: parcial([seis, tres], [seis, tres]),
      datos: conteo(2),
      codigo: lineas(CAMBIAR, 4),
    },
    {
      texto:
        "Por último 8', que apunta a 3' y al mismo 10. Es la raíz nueva, y con ella nace v2.",
      foto: fotoDe(a, {
        raices: [
          { etiqueta: "v1", nodo: v1 },
          { etiqueta: "v2", nodo: op.raiz, tono: "foco" },
        ],
        tonos: tonos([...op.creados]),
        conVersiones: true,
      }),
      datos: conteo(3),
      codigo: lineas(CAMBIAR, 3),
    },
  ];
  a.retener(op.raiz);
  const raices2 = [
    { etiqueta: "v1", nodo: v1 },
    { etiqueta: "v2", nodo: op.raiz },
  ];
  const alcance1 = a.alcanzables(v1);
  const compartidos = [...a.alcanzables(op.raiz)].filter((n) =>
    alcance1.has(n),
  );
  pasos.push({
    texto:
      "Bajo cada nodo ves qué versiones lo alcanzan. El 1 y el 10 son de las dos. Toca una etiqueta para ver esa versión sola: v1 conserva su 50.",
    foto: fotoDe(a, {
      raices: raices2,
      tonos: tonos(compartidos),
      conVersiones: true,
    }),
    datos: [
      { nombre: "saldo 6 en v1", valor: String(a.contenido(v1)[2]![1]) },
      {
        nombre: "saldo 6 en v2",
        valor: String(a.contenido(op.raiz)[2]![1]),
        activa: true,
      },
      { nombre: "compartidos", valor: String(compartidos.length) },
    ],
    codigo: lineas(CAMBIAR),
  });
  const op3 = a.cambiar(op.raiz, 10, 25);
  pasos.push({
    texto: "Dos: el camino solo pasa por la raíz y por el 10.",
    predice: {
      enunciado:
        "Ahora cambias la cuenta 10, desde v2. ¿Cuántos nodos nuevos crea v3?",
      respuesta: op3.creados.length,
      opciones: opciones([1, 2, 3, 5]),
      pista: "Cuenta los nodos del camino desde la raíz hasta el 10.",
    },
    foto: fotoDe(a, { raices: raices2, conVersiones: true }),
    datos: conteo(0),
    codigo: lineas(CAMBIAR),
  });
  a.retener(op3.raiz);
  const raices3 = [...raices2, { etiqueta: "v3", nodo: op3.raiz }];
  pasos.push({
    texto:
      "Nacen 10' y 8'', y 3' sigue compartido. El nodo 1 ya lo alcanzan tres raíces.",
    foto: fotoDe(a, {
      raices: raices3,
      tonos: tonos([...op3.creados]),
      conVersiones: true,
    }),
    datos: [
      {
        nombre: "nuevos",
        valor: String(op3.creados.length),
        activa: true,
      },
      { nombre: "copia total", valor: "5" },
      { nombre: "en memoria", valor: String(a.vivos) },
    ],
    codigo: lineas(CAMBIAR, 4),
  });
  pasos.push({
    texto:
      "Una estructura que conserva sus versiones anteriores se llama persistente. Una operación no modifica nada: devuelve una raíz nueva. Esta técnica de copiar solo el camino se llama copia de camino (*path copying*).",
    foto: fotoDe(a, { raices: raices3, conVersiones: true }),
    datos: [
      { nombre: "tres versiones, copiando todo", valor: "15" },
      { nombre: "con copia de camino", valor: String(a.vivos), activa: true },
    ],
    codigo: lineas(CAMBIAR),
  });
  return pasos;
}

const TAMANOS = [7, 31, 127, 1023, 8191, 65535];

export function guionEscala(): PasoP[] {
  const medidas = medirCamino(TAMANOS);
  const eje = medidas.map((m) => num(m.n));
  const medida = (hasta: number) => ({
    forma: "linea" as const,
    eje,
    ejeNombre: "nodos del árbol",
    hasta,
    series: [
      {
        nombre: "copia de camino",
        foco: true,
        valores: medidas.map((m) => m.copiados),
      },
    ],
  });
  const memoria = medirMemoria(65535, 1000);
  const fila = (k: number) => [
    num(medidas[k]!.n),
    String(medidas[k]!.copiados),
    num(medidas[k]!.n),
  ];
  const pasos: PasoP[] = [
    {
      texto: `¿Y en un árbol grande? Lo medimos: un árbol balanceado, con las dos ramas parejas, de ${medidas[0]!.n} nodos, y cambios en claves al azar. El peor cambio copió ${medidas[0]!.copiados}.`,
      titulo: "Nodos copiados por el peor cambio, medidos",
      medida: medida(1),
      codigo: lineas(CAMBIAR),
    },
    {
      texto: "Multiplicar el árbol por 4 sube la altura en 2, nada más.",
      predice: {
        enunciado: `Multiplica el árbol por 4. Con ${medidas[1]!.n} nodos, ¿cuántos copia el peor cambio?`,
        respuesta: medidas[1]!.copiados,
        opciones: opciones([5, 12, 31]),
        pista:
          "Se copia una altura, y la altura crece de a uno cada vez que el árbol se duplica.",
      },
      titulo: "Nodos copiados por el peor cambio, medidos",
      medida: medida(1),
      codigo: lineas(CAMBIAR),
    },
  ];
  for (let k = 1; k < medidas.length; k++)
    pasos.push({
      texto:
        k === medidas.length - 1
          ? `Con ${num(medidas[k]!.n)} nodos copia ${medidas[k]!.copiados}. Es la altura del camino: O(log n), que se lee «crece como el logaritmo». Con un millón, unos 20.`
          : `Con ${num(medidas[k]!.n)} nodos, ${medidas[k]!.copiados}.`,
      titulo: "Nodos copiados por el peor cambio, medidos",
      medida: medida(k + 1),
      codigo: lineas(CAMBIAR),
    });
  pasos.push({
    texto: `Y en memoria: mil cambios sobre ${num(memoria.n)} nodos dejaron ${num(memoria.conVersiones)} nodos vivos. Copiando todo serían ${num(memoria.copiaTotal)}. Con un millón de claves y mil cambios son unos 20.000 nodos nuevos, no mil millones.`,
    tabla: {
      columnas: ["Nodos del árbol", "Copia un cambio", "Copia total"],
      filas: [fila(1), fila(3), fila(5)],
    },
    datos: [
      {
        nombre: "tras mil cambios",
        valor: num(memoria.conVersiones),
        activa: true,
      },
      { nombre: "copiando todo", valor: num(memoria.copiaTotal) },
    ],
    codigo: lineas(CAMBIAR),
  });
  return pasos;
}

export function guionEjemplo(): PasoP[] {
  const a = new Almacen();
  const v1 = arbolDe(a, CUENTAS);
  const op = a.insertar(v1, 7, 35);
  const [siete, seis, tres] = op.creados as [number, number, number];
  const ruta = op.camino;
  const v = { etiqueta: "v1", nodo: v1 };
  const parcial = (visibles: readonly number[], foco: readonly number[]) =>
    fotoDe(a, {
      raices: [v],
      fantasmas: [op.raiz],
      ocultos: new Set(op.creados.filter((c) => !visibles.includes(c))),
      tonos: tonos(foco),
      conValor: false,
    });
  const conteo = (k: number): Dato[] => [
    { nombre: "nodos creados", valor: String(k), activa: true },
    { nombre: "versiones[2]", valor: k === 5 ? "8'" : "todavía nada" },
  ];
  const pasos: PasoP[] = ruta.map((_, k) => ({
    texto:
      k === 0
        ? "Insertamos 7 para crear la versión 2. Paso 1, bajar: 7 es menor que 8, a la izquierda."
        : k === 1
          ? "7 es mayor que 3, a la derecha."
          : "7 es mayor que 6, y el 6 no tiene hijo derecho. Ahí va el 7.",
    foto: parcial([], ruta.slice(0, k + 1)),
    datos: conteo(0),
    codigo: lineas(INSERTAR, k === 0 ? 2 : 4),
  }));
  pasos.push(
    {
      texto: "Paso 2, crear desde abajo. Se crea el nodo 7.",
      foto: parcial([siete], [siete]),
      datos: conteo(1),
      codigo: lineas(INSERTAR, 1),
    },
    {
      texto:
        "El 6 no se puede modificar, así que se crea 6', igual que el 6, con el 7 a la derecha.",
      foto: parcial([siete, seis], [siete, seis]),
      datos: conteo(2),
      codigo: lineas(INSERTAR, 5),
    },
    {
      texto:
        "Luego 3', igual que el 3, con 6' a la derecha y el mismo 1 a la izquierda.",
      foto: parcial([siete, seis, tres], [siete, seis, tres]),
      datos: conteo(3),
      codigo: lineas(INSERTAR, 5),
    },
    {
      texto: "Luego 8', con 3' a la izquierda y el mismo 10 a la derecha.",
      foto: parcial(op.creados, op.creados),
      datos: conteo(4),
      codigo: lineas(INSERTAR, 3),
    },
  );
  a.retener(op.raiz);
  const raices = [v, { etiqueta: "v2", nodo: op.raiz }];
  pasos.push({
    texto: "Paso 3, guardar la raíz nueva: versiones[2] = 8'.",
    foto: fotoDe(a, {
      raices: [v, { etiqueta: "v2", nodo: op.raiz, tono: "foco" }],
      conValor: false,
    }),
    datos: conteo(5).slice(1),
    codigo: lineas(INSERTAR),
  });
  pasos.push({
    texto: "Nueve: eran 5 y se crearon 4. Ninguno se borró.",
    predice: {
      enunciado:
        "v1 tiene 5 nodos y v2 tiene 6: 11 si los cuentas por separado. ¿Cuántos hay de verdad en memoria?",
      respuesta: a.vivos,
      opciones: opciones([7, 9, 11]),
      pista: "Cuenta las cajas del escenario.",
    },
    foto: fotoDe(a, {
      raices: [v, { etiqueta: "v2", nodo: op.raiz }],
      conValor: false,
      conVersiones: true,
    }),
    codigo: lineas(INSERTAR),
  });
  const fila = (ids: readonly number[], de: string) => [
    ids.map((id) => rotuloDe(a, id)).join(", "),
    de,
  ];
  const alcance1 = a.alcanzables(v1);
  const alcance2 = a.alcanzables(op.raiz);
  const solo1 = [...alcance1].filter((id) => !alcance2.has(id));
  const solo2 = [...alcance2].filter((id) => !alcance1.has(id));
  const ambas = [...alcance1].filter((id) => alcance2.has(id));
  pasos.push({
    texto: `Se crearon ${op.creados.length} nodos y se compartieron ${ambas.length}. Hay ${a.vivos} en memoria.`,
    foto: fotoDe(a, {
      raices,
      conValor: false,
      conVersiones: true,
      tonos: tonos(ambas),
    }),
    tabla: {
      columnas: ["Nodo", "¿De qué versión es?"],
      filas: [
        fila(solo1, "solo de la 1"),
        fila(solo2, "solo de la 2"),
        fila(ambas, "compartidos por las dos"),
      ],
    },
    codigo: lineas(INSERTAR),
  });
  const b1 = a.buscar(v1, 7);
  const b2 = a.buscar(op.raiz, 7);
  pasos.push(
    {
      texto: `Buscar 7 desde versiones[1] baja por 8, 3 y 6, y no lo encuentra: ${b1.visitados.length} nodos.`,
      foto: fotoDe(a, {
        raices,
        conValor: false,
        marca: b1.visitados.at(-1)!,
        tonos: tonos(b1.visitados),
      }),
      datos: [{ nombre: "buscar(v1, 7)", valor: "no está", activa: true }],
      codigo: lineas(INSERTAR),
    },
    {
      texto:
        "Desde versiones[2] baja por 8', 3', 6' y sí. Las dos búsquedas son O(h), con h la altura, igual que en un árbol normal.",
      foto: fotoDe(a, {
        raices,
        conValor: false,
        marca: b2.visitados.at(-1)!,
        tonos: tonos(b2.visitados),
      }),
      datos: [{ nombre: "buscar(v2, 7)", valor: "sí está", activa: true }],
      codigo: lineas(INSERTAR),
    },
    {
      texto:
        "Fíjate en el código: ninguna línea asigna a un campo de un nodo existente. Toda la operación crea nodos.",
      foto: fotoDe(a, { raices, conValor: false, conVersiones: true }),
      codigo: lineas(INSERTAR, [1, 3, 5]),
    },
  );
  return pasos;
}
