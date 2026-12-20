import { opciones, type Dato } from "./crecimiento-tipos";
import {
  Almacen,
  Historial,
  arbolDe,
  medirBasura,
  medirComparar,
  medirDispersion,
  medirMemoria,
  publicar,
  type Liberacion,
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
import { CAMBIAR, CUENTAS } from "./persistente-guiones";

const SOLTAR = [
  "función soltar(n):",
  "    n.cuenta ← n.cuenta − 1",
  "    si n.cuenta = 0:",
  "        soltar(n.izq)",
  "        soltar(n.der)",
  "        liberar(n)",
];

const DESHACER = [
  "raices ← [v1, v2, v3]",
  "actual ← 2",
  "función deshacer():  actual ← actual − 1",
  "función rehacer():   actual ← actual + 1",
  "función leer():      devolver raices[actual]",
];

const ESCRIBIR = [
  "función cambiar(n, x, valor):   # raíz nueva",
  "    crea nodos; ningún nodo viejo cambia",
  "función atajo(n, valor):        # el error",
  "    n.valor ← valor",
];

const COMPARAR = [
  "función comparar(a, b):",
  "    si a = b: devolver           # el mismo nodo: nada que mirar",
  "    anotar si la clave o el valor difieren",
  "    comparar(a.izq, b.izq)",
  "    comparar(a.der, b.der)",
];

const tonos = (ids: Iterable<number>, tono: Tono = "foco") =>
  Object.fromEntries([...ids].map((id) => [id, tono])) as Record<number, Tono>;

function dosVersiones() {
  const a = new Almacen();
  const v1 = arbolDe(a, CUENTAS);
  const op = a.insertar(v1, 7, 35);
  const v2 = publicar(a, op);
  return { a, v1, v2, op };
}

export function guionLiberar(): PasoP[] {
  const { a, v1, v2 } = dosVersiones();
  const raices = [
    { etiqueta: "v1", nodo: v1 },
    { etiqueta: "v2", nodo: v2 },
  ];
  const foto = (extra: Partial<OpcionesFoto> = {}) =>
    fotoDe(a, { raices, conValor: false, conRc: true, ...extra });
  const alcance2 = a.alcanzables(v2);
  const uno = a.camino(v1, 1).at(-1)!;
  const diez = a.camino(v1, 10).at(-1)!;
  const pasos: PasoP[] = [
    {
      texto:
        "Son las dos versiones del ejemplo. Dejaste de necesitar v1: quieres devolver su memoria. Pero no todos sus nodos son solo suyos.",
      foto: foto({ conVersiones: true, conRc: false }),
      datos: [{ nombre: "nodos en memoria", valor: String(a.vivos) }],
    },
    {
      texto:
        "Cada nodo lleva un contador: cuántos lo apuntan, nodos o versiones. El 1 y el 10 tienen 2 porque dos padres los apuntan.",
      foto: foto({ tonos: tonos([uno, diez]) }),
      datos: [{ nombre: "nodos en memoria", valor: String(a.vivos) }],
      codigo: lineas(SOLTAR),
    },
    {
      texto: "Mira cómo baja cada contador, desde la raíz de v1.",
      predice: {
        enunciado:
          "Vas a soltar v1. Un nodo se libera cuando su contador llega a 0. ¿Cuántos nodos se liberarán?",
        respuesta: [...a.alcanzables(v1)].filter((n) => !alcance2.has(n))
          .length,
        opciones: opciones([1, 3, 5]),
        pista: "Solo se van los nodos que v2 no alcanza.",
      },
      foto: foto(),
      codigo: lineas(SOLTAR, 0),
    },
  ];

  const antes = new Map<number, string>();
  for (const id of a.alcanzables(v1)) antes.set(id, rotuloDe(a, id));
  const eventos: Liberacion[] = [];
  const copia = dosVersiones();
  eventos.push(...copia.a.soltar(copia.v1));
  let libres = 0;
  const liberados = new Set<number>();
  for (const e of eventos) {
    const id = e.id;
    const rotulo = antes.get(id)!;
    if (e.libre) libres++;
    const texto = e.libre
      ? `${rotulo} baja a 0: nadie lo apunta, se libera y suelta a sus hijos.`
      : `${rotulo} baja a ${e.rc}: alguien más lo usa y se queda. Aquí se detiene esta rama.`;
    const f = foto({
      raices: raices.filter((r) => r.etiqueta !== "v1" || libres === 0),
      fantasmas: [v1],
      ocultos: new Set(liberados),
      tonos: tonos([id], e.libre ? "mal" : "foco"),
    });
    pasos.push({
      texto,
      foto: {
        ...f,
        nodos: f.nodos.map((n) => (n.id === id ? { ...n, rc: e.rc } : n)),
      },
      datos: [
        { nombre: "liberados", valor: String(libres), activa: true },
        { nombre: "nodos en memoria", valor: String(a.vivos - libres) },
      ],
      codigo: lineas(SOLTAR, e.libre ? [2, 5] : 1),
    });
    if (e.libre) liberados.add(id);
  }
  const fin = a.soltar(v1).filter((e) => e.libre).length;
  pasos.push({
    texto: `Se fueron ${fin} y v2 sigue entera. Eso lo hace un recolector de memoria, que busca lo que nadie alcanza, o un contador de referencias como este. Es el Rc de Rust, que usarás en la app.`,
    foto: fotoDe(a, {
      raices: [{ etiqueta: "v2", nodo: v2 }],
      conValor: false,
      conRc: true,
    }),
    datos: [
      { nombre: "liberados", valor: String(fin), activa: true },
      { nombre: "nodos en memoria", valor: String(a.vivos) },
    ],
    codigo: lineas(SOLTAR),
  });
  return pasos;
}

export const guionSeguro = () => conCodigo(pasosSeguro(), ESCRIBIR);

function pasosSeguro(): PasoP[] {
  const { a, v1, v2 } = dosVersiones();
  const raices = [
    { etiqueta: "v1", nodo: v1 },
    { etiqueta: "v2", nodo: v2 },
  ];
  const diez = a.camino(v2, 10).at(-1)!;
  const leer = (r: number) => a.contenido(r).at(-1)![1];
  const pasos: PasoP[] = [
    {
      texto:
        "Compartir solo funciona si nadie modifica un nodo ya publicado. Mira el 10: lo alcanzan las dos versiones.",
      foto: fotoDe(a, { raices, conVersiones: true, tonos: tonos([diez]) }),
      datos: [
        { nombre: "cuenta 10 en v1", valor: String(leer(v1)) },
        { nombre: "cuenta 10 en v2", valor: String(leer(v2)) },
      ],
    },
    {
      texto: "Hay un solo nodo 10: lo que se escribe ahí lo ven todos.",
      predice: {
        enunciado:
          "Para ahorrar nodos, alguien escribe 99 en el 10 desde v2. ¿Qué versiones cambian?",
        respuesta: "dos",
        opciones: [
          { valor: "v2", etiqueta: "Solo v2" },
          { valor: "dos", etiqueta: "Las dos" },
        ],
        pista: "Hay un solo nodo 10.",
      },
      foto: fotoDe(a, { raices, conVersiones: true, tonos: tonos([diez]) }),
    },
  ];
  a.escribirEnSitio(v2, 10, 99);
  pasos.push({
    codigo: lineas(ESCRIBIR, 3),
    texto:
      "Cambiaron las dos. Nadie pidió cambiar v1, y el fallo se verá mucho después. Por eso los nodos publicados son inmutables: no cambian nunca.",
    foto: fotoDe(a, {
      raices,
      conVersiones: true,
      tonos: tonos([diez], "mal"),
    }),
    datos: [
      { nombre: "cuenta 10 en v1", valor: String(leer(v1)), activa: true },
      { nombre: "cuenta 10 en v2", valor: String(leer(v2)), activa: true },
    ],
  });

  const b = new Almacen();
  const r1 = arbolDe(b, CUENTAS);
  let r2 = r1;
  const lecturas = b.leerConEscritor(r1, 1, () => {
    const o1 = b.cambiar(r2, 1, 20);
    const o2 = b.cambiar(o1.raiz, 10, 25);
    r2 = publicar(b, o2);
  });
  const ambas = [
    { etiqueta: "v1", nodo: r1 },
    { etiqueta: "v2", nodo: r2 },
  ];
  pasos.push({
    texto:
      "Los nodos que no cambian traen dos regalos. El primero: repetimos la transferencia de antes, con versiones.",
    foto: fotoDe(b, { raices: ambas, conVersiones: true }),
    datos: [{ nombre: "dinero real", valor: "160" }],
  });
  pasos.push({
    texto: "Síguelo: v1 no cambia aunque nazca v2.",
    predice: {
      enunciado:
        "Quien escribe crea v2, y el lector sigue en v1. ¿Qué total le dará?",
      respuesta: lecturas.at(-1)!.total,
      opciones: opciones([150, 160, 170]),
      pista: "v1 no cambia aunque nazca v2.",
    },
    foto: fotoDe(b, { raices: ambas, conValor: true, conVersiones: true }),
    datos: [{ nombre: "dinero real", valor: "160" }],
  });
  for (const l of lecturas) {
    pasos.push({
      texto: `Lee ${l.valor} de la cuenta ${b.nodo(l.id).clave}, en v1.`,
      foto: fotoDe(b, {
        raices: ambas,
        marca: l.id,
        tonos: tonos([l.id]),
      }),
      datos: [
        { nombre: "total del lector", valor: String(l.total), activa: true },
        { nombre: "dinero real", valor: "160" },
      ],
    });
  }
  const memoria = medirMemoria(1023, 1000);
  const lejos = medirDispersion(1023, 1000);
  pasos.push({
    texto:
      "160. Un lector normal tomaría un candado para que nadie escriba mientras lee. Aquí no hace falta: nadie puede cambiar v1. El segundo regalo es deshacer, que viene ahora. Los lenguajes funcionales están construidos sobre esto, y Clojure hace así sus vectores y mapas.",
    foto: fotoDe(b, { raices: ambas, conVersiones: true }),
    datos: [{ nombre: "total del lector", valor: "160", activa: true }],
  });
  pasos.push({
    texto: `El precio, medido con ${num(memoria.n)} claves y mil cambios: más memoria, más trabajo para liberarla y peor localidad, porque las versiones quedan esparcidas. Dos nodos seguidos de una búsqueda pasan a estar mucho más lejos.`,
    tarjetas: [
      {
        titulo: "Memoria",
        filas: [
          ["modificar en sitio", `${num(memoria.n)} nodos`],
          ["con versiones", `${num(memoria.conVersiones)} nodos`],
        ],
      },
      {
        titulo: "Distancia entre nodos seguidos",
        activa: true,
        filas: [
          ["árbol recién hecho", `${num(lejos.sinCambios)} puestos`],
          ["tras mil cambios", `${num(lejos.trasCambios)} puestos`],
        ],
      },
    ],
  });
  return pasos;
}

export function guionDeshacer(): PasoP[] {
  const a = new Almacen();
  const h = new Historial(a, arbolDe(a, CUENTAS));
  a.retener(h.raiz);
  a.soltar(h.raiz);
  h.aplicar((r) => a.cambiar(r, 6, 20));
  h.aplicar((r) => a.cambiar(r, 10, 25));
  const raices = () =>
    h.raices.map((nodo, k) => ({
      etiqueta: `v${k + 1}`,
      nodo,
      tono: (k === h.actual ? "foco" : "normal") as Tono,
    }));
  const antes = a.creados;
  const estado = (): Dato[] => [
    { nombre: "actual", valor: `v${h.actual + 1}`, activa: true },
    { nombre: "creados", valor: String(a.creados - antes) },
    {
      nombre: "cuenta 6",
      valor: String(a.contenido(h.raiz)[2]![1]),
    },
  ];
  const paso = (texto: string, linea: number, extra = {}): PasoP => ({
    texto,
    foto: fotoDe(a, { raices: raices(), conVersiones: true }),
    datos: estado(),
    codigo: lineas(DESHACER, linea),
    ...extra,
  });
  const pasos: PasoP[] = [
    paso(
      "Con versiones, deshacer deja de ser un problema de diseño. El editor guarda una lista de raíces, y la etiqueta en oro es la actual.",
      1,
    ),
  ];
  pasos.push(
    paso("Ninguno: solo cambia un número, el índice de la lista.", 2, {
      predice: {
        enunciado: "Al deshacer, ¿cuántos nodos se crean o se tocan?",
        respuesta: 0,
        opciones: opciones([0, 1, 3]),
        pista: "Mira el código: ¿qué línea escribe en un nodo?",
      },
    }),
  );
  h.deshacer();
  pasos.push(
    paso(
      "Deshacer es volver a la raíz anterior: O(1), un solo paso, sin invertir ninguna operación. El 20 sigue en la cuenta 6, porque v2 ya lo tenía.",
      2,
    ),
  );
  h.deshacer();
  pasos.push(paso("Otra vez, y vuelve el 50 original.", 2));
  h.rehacer();
  pasos.push(paso("Rehacer es avanzar en la lista.", 3));
  h.rehacer();
  pasos.push(
    paso(
      "Con una estructura efímera habría que escribir, para cada operación, su operación inversa, y mantenerla bien. Aquí no hay ninguna.",
      3,
    ),
  );
  const [v1, , v3] = h.raices as [number, number, number];
  const c = a.comparar(v1, v3);
  const grande = medirComparar(65535);
  pasos.push({
    texto:
      "Comparar versiones es igual de barato. Si dos raíces son el mismo nodo, las versiones son idénticas, sin recorrer nada. Y si dos subárboles comparten nodo, no hay que mirar dentro.",
    foto: fotoDe(a, {
      raices: [
        { etiqueta: "v1", nodo: v1 },
        { etiqueta: "v3", nodo: v3 },
      ],
      conVersiones: true,
    }),
    datos: [
      {
        nombre: "pares",
        valor: String(c.comparaciones),
        activa: true,
      },
      { nombre: "sin abrir", valor: String(c.saltados) },
      { nombre: "distintas", valor: String(c.distintas.length) },
    ],
    codigo: lineas(COMPARAR, 1),
  });
  pasos.push({
    texto: `Medido con ${num(grande.n)} nodos: dos versiones separadas por un cambio se comparan mirando ${grande.comparaciones} pares. Por eso git diff es tan rápido en proyectos enormes entre dos versiones cercanas.`,
    datos: [
      { nombre: "nodos del árbol", valor: num(grande.n) },
      {
        nombre: "pares",
        valor: String(grande.comparaciones),
        activa: true,
      },
    ],
    tarjetas: [
      {
        titulo: "Comparar recorriendo todo",
        filas: [["pares mirados", num(grande.n)]],
      },
      {
        titulo: "Saltando lo compartido",
        activa: true,
        filas: [["pares mirados", num(grande.comparaciones)]],
      },
    ],
    codigo: lineas(COMPARAR),
  });
  return pasos;
}

export const guionRompe = () => conCodigo(pasosRompe(), CAMBIAR);

function pasosRompe(): PasoP[] {
  const a = new Almacen();
  const v1 = arbolDe(
    a,
    [1, 2, 3, 4, 5, 6].map((c) => [c, c * 10]),
  );
  const op = a.cambiar(v1, 6, 99);
  const basura = medirBasura(65535, 90, 30);
  const eje = basura.pendientes.map((_, k) => k + 1);
  const pasos: PasoP[] = [
    {
      texto:
        "El O(log n) supone un árbol balanceado. Estas seis claves entraron en orden y cada una quedó a la derecha de la anterior.",
      foto: fotoDe(a, {
        raices: [{ etiqueta: "v1", nodo: v1 }],
        conValor: false,
      }),
      datos: [{ nombre: "altura", valor: String(a.altura(v1)) }],
    },
    {
      texto: "El camino hasta el 6 pasa por todos los nodos.",
      predice: {
        enunciado:
          "Vas a cambiar la clave 6, la más profunda. ¿Cuántos nodos nuevos?",
        respuesta: op.creados.length,
        opciones: opciones([1, 3, 6]),
        pista: "Cuenta los nodos desde la raíz hasta el 6.",
      },
      foto: fotoDe(a, {
        raices: [{ etiqueta: "v1", nodo: v1 }],
        conValor: false,
      }),
    },
  ];
  a.retener(op.raiz);
  pasos.push(
    {
      texto:
        "Seis: el camino es O(n), y copiarlo también. Es la copia total otra vez.",
      foto: fotoDe(a, {
        raices: [
          { etiqueta: "v1", nodo: v1 },
          { etiqueta: "v2", nodo: op.raiz },
        ],
        conValor: false,
        tonos: tonos(op.creados),
      }),
      datos: [
        {
          nombre: "nodos nuevos",
          valor: String(op.creados.length),
          activa: true,
        },
        { nombre: "compartidos", valor: "0" },
      ],
    },
    {
      texto:
        "En un array, cambiar un valor no tiene camino que copiar: es una fila plana, y habría que copiarla entera. Por eso los vectores persistentes usan por dentro un árbol ancho, con muchos hijos por nodo y un camino muy corto.",
      tarjetas: [
        {
          titulo: "Array de un millón",
          filas: [["copia un cambio", num(1_000_000)]],
        },
        {
          titulo: "Árbol binario",
          filas: [["copia un cambio", "20 nodos"]],
        },
        {
          titulo: "Árbol de 32 hijos",
          activa: true,
          filas: [
            [
              "copia un cambio",
              `${Math.ceil(Math.log(1_000_000) / Math.log(32))} nodos`,
            ],
          ],
        },
      ],
    },
    {
      texto: `Otro límite: muchos cambios sueltos en un sistema de tiempo real. Cada cambio deja nodos viejos, y el recolector los limpia de golpe. Aquí, cada 30 cambios sobre ${num(65535)} nodos: se acumulan hasta ${basura.pico} y caen.`,
      titulo: "Nodos esperando al recolector, medidos",
      medida: {
        forma: "linea",
        eje,
        ejeNombre: "cambios",
        series: [
          { nombre: "nodos esperando", foco: true, valores: basura.pendientes },
        ],
      },
    },
    {
      texto:
        "Cada caída es trabajo hecho de una vez: una pausa. En un juego o en un control de frenos, esa pausa puede llegar en el peor momento.",
      titulo: "Nodos esperando al recolector, medidos",
      medida: {
        forma: "linea",
        eje,
        ejeNombre: "cambios",
        series: [
          { nombre: "nodos esperando", foco: true, valores: basura.pendientes },
        ],
      },
      datos: [
        {
          nombre: "pico de nodos por limpiar",
          valor: String(basura.pico),
          activa: true,
        },
      ],
    },
  );
  return pasos;
}

export const guionUsos = () => conCodigo(pasosUsos(), CAMBIAR);

function pasosUsos(): PasoP[] {
  const a = new Almacen();
  const disco = arbolDe(a, CUENTAS);
  const op = a.cambiar(disco, 1, 31);
  const hoy = publicar(a, op);
  const raices = [
    { etiqueta: "instantánea", nodo: disco },
    { etiqueta: "disco", nodo: hoy },
  ];
  const b = new Almacen();
  const r1 = arbolDe(b, CUENTAS);
  const lector = b.enOrden(r1)[3]!;
  const op2 = b.cambiar(r1, 6, 20);
  const r2 = publicar(b, op2);
  return [
    {
      texto:
        "Los sistemas de archivos ZFS y Btrfs guardan los bloques del disco en un árbol, y escriben con copia del camino: nunca sobrescriben un bloque en sitio.",
      foto: fotoDe(a, {
        raices: [{ etiqueta: "disco", nodo: disco }],
        conValor: false,
      }),
    },
    {
      texto:
        "Una instantánea de todo el disco es guardar una raíz: un puntero, aunque el disco tenga terabytes. Cambiar un bloque copia su camino, y la instantánea sigue viendo el bloque viejo.",
      foto: fotoDe(a, {
        raices,
        conValor: false,
        conVersiones: true,
        tonos: tonos(op.creados),
      }),
      datos: [
        {
          nombre: "bloques escritos",
          valor: String(op.creados.length),
          activa: true,
        },
        { nombre: "bloques sobrescritos", valor: "0" },
      ],
    },
    {
      texto:
        "Las transacciones de muchas bases de datos usan la misma idea: cada una lee la versión en la que empezó, y así los lectores no bloquean a los escritores.",
      foto: fotoDe(b, {
        raices: [
          { etiqueta: "lector", nodo: r1 },
          { etiqueta: "escritor", nodo: r2 },
        ],
        marca: lector,
        tonos: tonos(op2.creados),
        conVersiones: true,
      }),
      datos: [{ nombre: "candados del lector", valor: "0", activa: true }],
    },
  ];
}
