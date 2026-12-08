import { opciones } from "./crecimiento-tipos";
import { METRO, Skiplist, type Lugar } from "./skiplist";
import { BUSCAR, metro } from "./skiplist-guiones";
import {
  destino,
  fotoDe,
  idEnlace,
  lineas,
  lugar,
  num,
  parada,
  rutaEntera,
  trenDe,
  trenFinal,
  type PasoSkip,
  type Tono,
} from "./skiplist-foto";
import {
  medirForma,
  medirGrandesNumeros,
  medirMoneda,
  medirOrden,
} from "./skiplist-medidas";

export const INSERTAR = [
  "función insertar(s, x):",
  "    previos ← buscar x, guardando el último de cada nivel",
  "    altura ← 0",
  "    mientras moneda() = cara: altura ← altura + 1",
  "    nuevo ← nodo con altura + 1 enlaces",
  "    para cada nivel de 0 a altura:",
  "        nuevo.siguiente[nivel] ← previos[nivel].siguiente[nivel]",
  "        previos[nivel].siguiente[nivel] ← nuevo",
];

const BORRAR = [
  "función borrar(s, x):",
  "    previos ← buscar x, guardando el último de cada nivel",
  "    nodo ← previos[0].siguiente[0]",
  "    para cada nivel de nodo.altura a 0:",
  "        previos[nivel].siguiente[nivel] ← nodo.siguiente[nivel]",
];

export const SEMILLA_CLASE = 54;

export function ultimos(s: Skiplist, x: number) {
  const b = s.buscar(x - 1);
  const niveles = [...new Set(b.decisiones.map((d) => d.nivel))];
  return niveles.map((nivel) => {
    const d = b.decisiones.filter((v) => v.nivel === nivel).at(-1)!;
    return { nivel, en: d.en, siguiente: d.siguiente, decision: d };
  });
}

const marcarPrevios = (l: readonly { nivel: number; en: Lugar }[]) =>
  Object.fromEntries(
    l.map((p) => [parada(p.en, p.nivel), "foco" as Tono]),
  ) as Record<string, Tono>;

export function moneda(s: Skiplist, x: number, niveles: number) {
  const pasos: PasoSkip[] = [];
  const { altura, tiros } = s.tirar();
  const previos = ultimos(s, x);
  const marcas = marcarPrevios(previos);
  pasos.push({
    texto: `Nace el nodo ${x}, por ahora solo en el nivel 0. Nadie decide su altura: la decide una moneda. Cara, sube un nivel; cruz, se queda.`,
    foto: fotoDe(s, {
      niveles,
      nueva: { clave: x, altura: 0 },
      paradas: marcas,
    }),
    codigo: lineas(INSERTAR, 2),
    etiqueta: "Lanzar la moneda",
    tiros: [],
    datos: [
      { nombre: "insertas", valor: String(x) },
      { nombre: "altura", valor: "0", activa: true },
    ],
  });
  let h = 0;
  tiros.forEach((t, k) => {
    if (t) h++;
    const mas = k < tiros.length - 1;
    pasos.push({
      texto: t
        ? `Cara: la torre sube al nivel ${h}. Otra vez.`
        : `Cruz: se detiene. La torre de ${x} llega al nivel ${h}: altura ${h}.`,
      foto: fotoDe(s, {
        niveles,
        nueva: { clave: x, altura: h },
        paradas: marcas,
      }),
      codigo: lineas(INSERTAR, 3),
      tiros: tiros.slice(0, k + 1),
      datos: [
        { nombre: "insertas", valor: String(x) },
        { nombre: "altura", valor: String(h), activa: true },
      ],
      ...(mas ? { etiqueta: "Lanzar la moneda" } : {}),
    });
  });
  return { pasos, altura, tiros, previos };
}

export function coser(
  s: Skiplist,
  x: number,
  altura: number,
  tiros: readonly boolean[],
  niveles: number,
) {
  const pasos: PasoSkip[] = [];
  let hechas = 0;
  s.insertar(x, altura, (e) => {
    hechas++;
    if (e.de === x) return;
    const sigue = destino(
      s.enlaces(e.nivel).find((v) => v.de === x)?.a ?? null,
    );
    pasos.push({
      texto: `Nivel ${e.nivel}: ${x} apunta a ${sigue}, y ${lugar(e.de)} deja de apuntar a ${sigue} para apuntar a ${x}. Dos escrituras.`,
      foto: fotoDe(s, {
        niveles,
        tonos: {
          [idEnlace({ nivel: e.nivel, de: e.de })]: "foco",
          [idEnlace({ nivel: e.nivel, de: x })]: "foco",
        },
      }),
      codigo: lineas(INSERTAR, [6, 7]),
      tiros,
      datos: [
        { nombre: "insertas", valor: String(x) },
        { nombre: "nivel", valor: String(e.nivel), activa: true },
        { nombre: "escrituras", valor: String(hechas) },
      ],
    });
  });
  return pasos;
}

export function guionMoneda(): PasoSkip[] {
  const s = Skiplist.conAlturas(METRO, { semilla: SEMILLA_CLASE });
  const NIVELES = 4;
  const previos = ultimos(s, 25);
  const inicio = fotoDe(s, { niveles: NIVELES });
  const pasos: PasoSkip[] = [
    {
      texto:
        "Hasta ahora subiste las torres a mano, en los sitios justos. Mantener esa forma perfecta en cada inserción saldría tan caro como reparar un árbol. Llega el 25: mira qué hizo William Pugh en 1990.",
      foto: inicio,
      codigo: lineas(INSERTAR),
      datos: [{ nombre: "insertas", valor: "25" }],
    },
  ];
  previos.forEach((p, k) => {
    const vistos = previos.slice(0, k + 1);
    if (p.nivel === 1)
      pasos.push({
        texto: "Baja al nivel 1 y sigue mientras no se pase de 25.",
        foto: fotoDe(s, {
          niveles: NIVELES,
          paradas: marcarPrevios(previos.slice(0, k)),
        }),
        codigo: lineas(INSERTAR, 1),
        datos: [{ nombre: "insertas", valor: "25" }],
        predice: {
          enunciado: "en el nivel 1, ¿cuál es el último nodo antes de 25?",
          respuesta: lugar(p.en),
          opciones: opciones(["ini", "10", "20", "30"]),
          pista: "Solo cuentan las estaciones que paran en el nivel 1.",
        },
      });
    pasos.push({
      texto: `Se busca como siempre. En el nivel ${p.nivel}, el último antes de 25 es ${lugar(p.en)}. Se anota: es el nodo previo de ese nivel.`,
      foto: fotoDe(s, {
        niveles: NIVELES,
        tren: trenDe(p.decision),
        paradas: marcarPrevios(vistos),
      }),
      codigo: lineas(INSERTAR, 1),
      datos: [
        { nombre: "insertas", valor: "25" },
        { nombre: "nivel", valor: String(p.nivel) },
        { nombre: "previo", valor: lugar(p.en), activa: true },
      ],
    });
  });
  const primero = moneda(s, 25, NIVELES);
  pasos.push(...primero.pasos);
  pasos.push(...coser(s, 25, primero.altura, primero.tiros, NIVELES));
  pasos.push({
    texto:
      "El nivel 2 no se tocó: la torre no llega ahí. Nada se movió, solo se escribieron los enlaces de alrededor.",
    foto: fotoDe(s, { niveles: NIVELES }),
    codigo: lineas(INSERTAR),
    tiros: primero.tiros,
    datos: [
      { nombre: "insertas", valor: "25" },
      { nombre: "altura", valor: String(primero.altura) },
      {
        nombre: "escrituras",
        valor: String((primero.altura + 1) * 2),
        activa: true,
      },
    ],
  });
  const segundo = moneda(s, 45, NIVELES);
  segundo.pasos[0]!.texto =
    "Otra clave, 45. Sus previos ya están marcados, con la misma búsqueda. Y otra moneda.";
  pasos.push(...segundo.pasos);
  pasos.push({
    texto:
      "Esta torre llegó al nivel 3, más alta que cualquiera. La cabecera gana un nivel, y las escrituras se reparten en todos.",
    foto: fotoDe(s, { niveles: NIVELES, nueva: { clave: 45, altura: 3 } }),
    codigo: lineas(INSERTAR, 5),
    tiros: segundo.tiros,
    datos: [{ nombre: "insertas", valor: "45" }],
    predice: {
      enunciado: "¿en cuántos niveles hay que enlazar 45?",
      respuesta: segundo.altura + 1,
      opciones: opciones([1, 3, 4, 8]),
      pista: "Una torre de altura 3 vive en los niveles 0, 1, 2 y 3.",
    },
  });
  pasos.push(...coser(s, 45, segundo.altura, segundo.tiros, NIVELES));
  const tercero = moneda(s, 70, NIVELES);
  tercero.pasos[0]!.texto =
    "Una más, 70, al final de la lista. Es la inserción más común de todas.";
  pasos.push(...tercero.pasos);
  pasos.push(...coser(s, 70, tercero.altura, tercero.tiros, NIVELES));
  pasos.push({
    texto:
      "La mitad de las veces sale cruz a la primera y solo se tocan dos enlaces. Tres inserciones, tres alturas, y ninguna miró la forma de la lista.",
    foto: fotoDe(s, { niveles: NIVELES }),
    codigo: lineas(INSERTAR),
    datos: [
      { nombre: "claves", valor: String(s.n) },
      { nombre: "reparaciones", valor: "0", activa: true },
    ],
  });
  return pasos;
}

export function guionOrden(): PasoSkip[] {
  const TAMANOS = [100, 250, 500, 750, 1000];
  const m = medirOrden(TAMANOS, 7);
  const ultimo = m.at(-1)!;
  const s = new Skiplist({ semilla: 7 });
  for (let i = 1; i <= 8; i++) s.insertar(i * 10);
  const eje = TAMANOS;
  const medida = (hasta: number) => ({
    forma: "linea" as const,
    eje,
    ejeNombre: "claves insertadas en orden creciente",
    hasta,
    series: [
      {
        nombre: "árbol sin balance",
        valores: m.map((v) => v.arbol),
      },
      { nombre: "skiplist", valores: m.map((v) => v.lista), foco: true },
    ],
  });
  return [
    {
      texto:
        "10, 20, 30… en orden creciente. Es la entrada que destroza a un árbol de búsqueda sin balance: cada clave cae a la derecha de la anterior y el árbol se vuelve una lista. La skiplist solo miró sus monedas.",
      foto: fotoDe(s),
      codigo: lineas(INSERTAR, 3),
      datos: [
        { nombre: "claves", valor: String(s.n) },
        { nombre: "orden", valor: "creciente", activa: true },
      ],
    },
    {
      texto:
        "La altura sale de la moneda, nunca de la clave, así que el orden de llegada no puede torcer nada. Eso se puede medir.",
      foto: fotoDe(s),
      codigo: lineas(INSERTAR, 3),
      predice: {
        enunciado:
          "insertas de 0 a 999 en orden en un árbol sin balance. ¿Cuántas comparaciones cuesta buscar, de media?",
        respuesta: "500",
        opciones: opciones(["10", "20", "100", "500"]),
        pista: "Si el árbol es una lista, recorres la mitad de media.",
      },
    },
    {
      texto: `Con ${m[0]!.n} claves: ${m[0]!.arbol} comparaciones en el árbol y ${num(m[0]!.lista)} en la skiplist.`,
      titulo: "Comparaciones de media por búsqueda",
      medida: medida(1),
      codigo: lineas(BUSCAR),
    },
    {
      texto: "Cada clave nueva alarga el árbol. La skiplist casi no se entera.",
      titulo: "Comparaciones de media por búsqueda",
      medida: medida(3),
      codigo: lineas(BUSCAR),
    },
    {
      texto: `Con 1.000 claves: ${ultimo.arbol} comparaciones contra ${num(ultimo.lista)}. La aleatoriedad reemplaza al rebalanceo: nada se repara, porque nada se tuerce.`,
      titulo: "Comparaciones de media por búsqueda",
      medida: medida(5),
      codigo: lineas(BUSCAR),
    },
  ];
}

export function guionForma(): PasoSkip[] {
  const N = 1024;
  const f = medirForma(N, 7);
  const f4 = medirMoneda(N, 0.25, 7);
  const f2 = medirMoneda(N, 0.5, 7);
  const grandes = medirGrandesNumeros([16, 64, 256, 1024], 3);
  const s = new Skiplist({ semilla: 3 });
  for (let i = 0; i < 48; i++) s.insertar(i);
  const enNivel = (k: number) => s.torres().filter((t) => t.altura >= k).length;
  const medida = (conEsperado: boolean) => ({
    forma: "barras" as const,
    eje: f.conteo.map((_, k) => k),
    ejeNombre: "nivel",
    series: [
      { nombre: "medido", valores: f.conteo, foco: true },
      ...(conEsperado ? [{ nombre: "esperado", valores: f.esperado }] : []),
    ],
  });
  return [
    {
      texto: `48 torres reales, y cada una tiró sus monedas sin saber nada de las demás. Aun así: ${enNivel(0)} en el nivel 0, ${enNivel(1)} en el 1, ${enNivel(2)} en el 2, ${enNivel(3)} en el 3.`,
      foto: fotoDe(s, { denso: true }),
      codigo: lineas(INSERTAR, 3),
      datos: [0, 1, 2, 3].map((k) => ({
        nombre: `nivel ${k}`,
        valor: String(enNivel(k)),
      })),
    },
    {
      texto:
        "Para llegar al nivel 1 hace falta una cara: 1 de cada 2. Para el nivel 2, dos seguidas: 1 de cada 4. Para el nivel 3, tres: 1 de cada 8.",
      foto: fotoDe(s, { denso: true }),
      codigo: lineas(INSERTAR, 3),
      predice: {
        enunciado: `con ${num(N)} torres, ¿cuántas esperas que lleguen al nivel 3?`,
        respuesta: 128,
        opciones: opciones([512, 256, 128, 10]),
        pista: "Tres caras seguidas: la mitad de la mitad de la mitad.",
      },
    },
    {
      texto: `Medido: ${f.conteo.slice(0, 4).map(num).join(", ")}… cada nivel tiene alrededor de la mitad que el de abajo. Es la forma perfecta, en promedio, sin que nadie la mantenga.`,
      titulo: `Torres que llegan a cada nivel, ${num(N)} claves`,
      medida: medida(true),
      codigo: lineas(INSERTAR, 3),
    },
    {
      texto: `La mitad exacta es solo la media. Hay tramos con pocas torres altas y otros con muchas, pero con más claves las desviaciones se compensan: en 20 listas, lo peor que se aleja el nivel 1 del 50 % pasa de ${num(grandes[0]!.desvio)} puntos a ${num(grandes.at(-1)!.desvio)}. Es la ley de los grandes números.`,
      titulo: "Peor desvío del 50 % en el nivel 1, en puntos",
      medida: {
        forma: "linea",
        eje: grandes.map((g) => g.n),
        ejeNombre: "claves",
        series: [
          {
            nombre: "desvío",
            valores: grandes.map((g) => g.desvio),
            foco: true,
          },
        ],
      },
      codigo: lineas(INSERTAR, 3),
    },
    {
      texto: `¿Cuánta memoria gasta? 1 enlace siempre, más 1/2, más 1/4…, que suman 2. Dos por nodo, igual que un árbol binario. Medido: ${num(Math.round(f2.enlaces * 100) / 100)}. Con una moneda de 1/4, como usa Redis, gastas menos enlaces a cambio de viajes algo más largos.`,
      tarjetas: [
        {
          titulo: "Moneda de 1/2",
          activa: true,
          filas: [
            ["enlaces por nodo", num(Math.round(f2.enlaces * 100) / 100)],
            ["saltos por búsqueda", num(Math.round(f2.saltos * 10) / 10)],
            ["niveles", String(f2.niveles)],
          ],
        },
        {
          titulo: "Moneda de 1/4",
          filas: [
            ["enlaces por nodo", num(Math.round(f4.enlaces * 100) / 100)],
            ["saltos por búsqueda", num(Math.round(f4.saltos * 10) / 10)],
            ["niveles", String(f4.niveles)],
          ],
        },
      ],
      codigo: lineas(INSERTAR, 3),
    },
  ];
}

export function guionBorrar(): PasoSkip[] {
  const s = metro();
  const previos = ultimos(s, 30).sort((a, b) => b.nivel - a.nivel);
  const marcas = marcarPrevios(previos);
  const pasos: PasoSkip[] = [
    {
      texto:
        "Borrar es lo contrario de insertar. Vas a quitar justo la torre más alta, la que más atajos da. Se busca igual, guardando el último nodo de cada nivel.",
      foto: fotoDe(s, { paradas: marcas }),
      codigo: lineas(BORRAR, 1),
      datos: [
        { nombre: "borras", valor: "30" },
        {
          nombre: "previos",
          valor: previos.map((p) => lugar(p.en)).join(", "),
          activa: true,
        },
      ],
    },
    {
      texto:
        "En cada nivel donde esté el nodo, el previo pasa a apuntar a su siguiente. De arriba abajo.",
      foto: fotoDe(s, { paradas: marcas }),
      codigo: lineas(BORRAR, 3),
      datos: [{ nombre: "borras", valor: "30" }],
      predice: {
        enunciado:
          "¿cuántos enlaces hay que escribir para quitar la torre de 30?",
        respuesta: 3,
        opciones: opciones([1, 3, 6, 7]),
        pista: "Uno por nivel: al que apuntaba a 30 le das el siguiente de 30.",
      },
    },
  ];
  let hechas = 0;
  s.borrar(30, (e) => {
    hechas++;
    pasos.push({
      texto: `Nivel ${e.nivel}: ${lugar(e.de)} ahora apunta a ${destino(e.a)}. El 30 ya no está en esta vía.`,
      foto: fotoDe(s, {
        niveles: 3,
        tonos: { [idEnlace({ nivel: e.nivel, de: e.de })]: "foco" },
        ...(e.nivel > 0 ? { nueva: { clave: 30, altura: e.nivel - 1 } } : {}),
      }),
      codigo: lineas(BORRAR, 4),
      datos: [
        { nombre: "borras", valor: "30" },
        { nombre: "escrituras", valor: String(hechas), activa: true },
      ],
    });
  });
  const b = s.buscar(40);
  pasos.push({
    texto: `Se fue la torre más alta y nadie reparó nada. El nivel 2 quedó vacío, y buscar 40 sigue acertando, con ${b.saltos} saltos. Las monedas de las próximas inserciones volverán a poner atajos.`,
    foto: fotoDe(s, { niveles: 3, tren: trenFinal(b), ruta: rutaEntera(b) }),
    codigo: lineas(BUSCAR),
    datos: [
      { nombre: "buscas", valor: "40" },
      { nombre: "resultado", valor: "está", activa: true },
      { nombre: "saltos", valor: String(b.saltos) },
    ],
  });
  return pasos;
}
