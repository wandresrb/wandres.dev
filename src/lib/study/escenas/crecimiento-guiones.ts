import {
  Carrito,
  contarPrograma,
  medirLlamada,
  mitades,
  pasosConstantes,
  tablaEjemplo,
  type Programa,
} from "./crecimiento";
import { ConHash, sitiosATocar, sitiosDeUso } from "./interfaz-y-costo";

import { guionCasos, guionReloj } from "./crecimiento-casos";
import {
  guionConstantes,
  guionCota,
  guionCurvas,
  guionPromesas,
  guionTres,
  type PasoGrafica,
} from "./crecimiento-graficas";
import { mil, opciones } from "./crecimiento-tipos";
import type { Base, Dato, Linea } from "./crecimiento-tipos";

export interface Tarjeta {
  titulo: string;
  detalle: string;
  pasos?: number;
  columnas: number;
  puntos: number;
  llenos: number;
  activa?: boolean;
  escala?: string;
}

export interface PasoPuntos extends Base {
  tarjetas: readonly [Tarjeta, Tarjeta];
  codigo: readonly Linea[];
  mueve?: "programas" | "espacio";
}

const codigoProgramas = (activa: "r1" | "r2" | "ninguna"): Linea[] => [
  { texto: "# R1: 3 líneas" },
  { texto: "para i de 1 a n:" },
  { texto: "    para j de 1 a n:" },
  { texto: "        total ← total + 1", activa: activa === "r1" },
  { texto: "# R2: 10 líneas" },
  { texto: "a ← 0; b ← 0; c ← 0 ..." },
  { texto: "... 9 asignaciones en total" },
  { texto: "para i de 1 a n:" },
  { texto: "    total ← total + 1", activa: activa === "r2" },
];

const CODIGO_SUMA: Linea[] = [
  { texto: "# con un bucle" },
  { texto: "para i de 1 a n:" },
  { texto: "    s ← s + i" },
  { texto: "# con la fórmula" },
  { texto: "s ← n × (n + 1) / 2" },
];

export function tarjetasProgramas(
  n: number,
  llenos: { r1: number; r2: number } = {
    r1: contarPrograma("r1", n),
    r2: contarPrograma("r2", n),
  },
  activa?: "r1" | "r2",
): readonly [Tarjeta, Tarjeta] {
  const tarjeta = (p: Programa, titulo: string, lleno: number): Tarjeta => ({
    titulo,
    detalle: p === "r1" ? "3 líneas" : "10 líneas",
    pasos: lleno,
    columnas: Math.max(n, 5),
    puntos: contarPrograma(p, n),
    llenos: lleno,
    activa: activa === p,
  });
  return [tarjeta("r1", "R1", llenos.r1), tarjeta("r2", "R2", llenos.r2)];
}

function guionContar(): PasoPuntos[] {
  const n = 5;
  const quinientos = {
    r1: contarPrograma("r1", 500),
    r2: contarPrograma("r2", 500),
  };
  const ceros = { r1: 0, r2: 0 };
  const pasos: PasoPuntos[] = [
    {
      tarjetas: tarjetasProgramas(n, ceros),
      codigo: codigoProgramas("ninguna"),
      texto:
        "El costo de una operación se mide contando sus pasos básicos: leer o escribir un valor, comparar dos, seguir un enlace. Aquí, n vale 5 y un paso es una asignación o una suma. Cada punto es un paso.",
    },
    {
      tarjetas: tarjetasProgramas(n, ceros),
      codigo: codigoProgramas("ninguna"),
      texto: "A contar.",
      predice: {
        enunciado: "¿qué programa hace menos pasos?",
        respuesta: "R2",
        opciones: opciones(["R1", "R2"]),
        pista:
          "No cuentes las líneas escritas: cuenta cuántas veces corre la suma.",
      },
    },
  ];
  for (let i = 1; i <= n; i++)
    pasos.push({
      tarjetas: tarjetasProgramas(n, { r1: i * n, r2: 0 }, "r1"),
      codigo: codigoProgramas("r1"),
      texto: `R1, vuelta ${i} del bucle de afuera: el de adentro repite la suma ${n} veces.`,
    });
  const total = contarPrograma("r1", n);
  pasos.push(
    {
      tarjetas: tarjetasProgramas(n, { r1: total, r2: 9 }, "r2"),
      codigo: codigoProgramas("ninguna"),
      texto: "R2 empieza con 9 asignaciones, cada una una vez.",
    },
    {
      tarjetas: tarjetasProgramas(
        n,
        { r1: total, r2: contarPrograma("r2", n) },
        "r2",
      ),
      codigo: codigoProgramas("r2"),
      texto: `Su bucle suma ${n} veces, y termina. R1: 3 líneas, ${total} pasos. R2: 10 líneas, ${contarPrograma("r2", n)} pasos. Menos líneas no significa menos trabajo.`,
    },
    {
      tarjetas: tarjetasProgramas(n),
      codigo: codigoProgramas("ninguna"),
      texto: "Con n = 500 ya no caben en la pantalla, punto por paso.",
      predice: {
        enunciado: "con n = 500, ¿cuántas veces corre la suma de R1?",
        respuesta: quinientos.r1,
        opciones: opciones([500, 1000, quinientos.r1]),
        pista: "Dos bucles, uno dentro del otro: 500 vueltas de 500.",
      },
    },
    {
      tarjetas: [
        {
          titulo: "R1",
          detalle: "n = 500",
          pasos: quinientos.r1,
          columnas: 5,
          puntos: 25,
          llenos: 25,
          escala: "Cada punto son 10.000 pasos",
        },
        {
          titulo: "R2",
          detalle: "n = 500",
          pasos: quinientos.r2,
          columnas: 5,
          puntos: 25,
          llenos: Math.ceil(quinientos.r2 / 10_000),
          escala: "Cada punto son 10.000 pasos",
        },
      ],
      codigo: codigoProgramas("ninguna"),
      texto: `${mil(quinientos.r1)} contra ${quinientos.r2}. El costo se escribe en función de n, el tamaño de los datos, porque lo que importa es qué pasa cuando n crece.`,
    },
  );
  const bucle = contarPrograma("bucle", 1000);
  const formula = contarPrograma("formula", 1000);
  const suma = (lleno: number): readonly [Tarjeta, Tarjeta] => [
    {
      titulo: "Con un bucle",
      detalle: "1 + 2 + … + n",
      pasos: lleno,
      columnas: 5,
      puntos: 25,
      llenos: lleno ? 25 : 0,
      escala: "Cada punto son 40 pasos",
    },
    {
      titulo: "Con la fórmula",
      detalle: "n(n + 1) / 2",
      pasos: lleno ? formula : 0,
      columnas: 5,
      puntos: 25,
      llenos: lleno ? 1 : 0,
      escala: "Cada punto son 40 pasos",
    },
  ];
  pasos.push(
    {
      tarjetas: suma(0),
      codigo: CODIGO_SUMA,
      texto:
        "Otra cosa: sumar 1 + 2 + … + 1000. Dos programas dan el mismo resultado, 500.500.",
      predice: {
        enunciado: "¿los dos cuestan lo mismo?",
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "Sí, hacen lo mismo" },
          { valor: "no", etiqueta: "No" },
        ],
        pista:
          "La fórmula se calcula de una vez. ¿Cuántas vueltas da el bucle?",
      },
    },
    {
      tarjetas: suma(bucle),
      codigo: CODIGO_SUMA,
      texto: `${mil(bucle)} pasos contra ${formula}. La misma tarea no implica el mismo costo.`,
    },
    {
      tarjetas: tarjetasProgramas(8),
      codigo: codigoProgramas("ninguna"),
      mueve: "programas",
      texto:
        "Mueve n. Busca desde qué n empieza a ganar R2, y mira qué forma tiene cada montón.",
    },
  );
  return pasos;
}

export interface FilaBarra {
  nombre: string;
  valor: number;
  foco?: boolean;
  rotulo?: string;
}

export interface PasoBarras extends Base {
  titulo: string;
  filas: readonly FilaBarra[];
  datos: readonly Dato[];
  codigo: readonly Linea[];
}

const CODIGO_EJEMPLO = [
  "función ejemplo(a):  # n = longitud(a)",
  "    s ← 0",
  "    para cada x en a:",
  "        s ← s + x",
  "    para cada x en a:",
  "        para cada y en a:",
  "            si x = y: c ← c + 1",
  "    devolver s",
];

const LINEA_DE = [1, 3, 6, 7];

const codigoEjemplo = (k?: number): Linea[] =>
  CODIGO_EJEMPLO.map((texto, l) => ({
    texto,
    activa: k !== undefined && l === LINEA_DE[k],
  }));

function guionReceta(): PasoBarras[] {
  const t = tablaEjemplo(4);
  const titulo = "Veces que corre cada línea, con n = 4";
  const filas = (hasta: number, foco?: number): FilaBarra[] =>
    t.lineas.map((l, k) => ({
      nombre: l.texto,
      valor: k < hasta ? l.veces : 0,
      rotulo: k < hasta ? mil(l.veces) : "·",
      foco: k === foco,
    }));
  const grande = tablaEjemplo(1000);
  const vueltas = mitades(1024);
  const barrasMitades: FilaBarra[] = [1024, ...vueltas].map((v, k) => ({
    nombre: k ? `vuelta ${k}` : "al empezar",
    valor: v,
    rotulo: mil(v),
    foco: k === vueltas.length,
  }));
  const CODIGO_MITAD: Linea[] = [
    { texto: "mientras n > 1:" },
    { texto: "    n ← n / 2", activa: true },
  ];
  const lineasCaras = (["leer", "contiene", "borrar", "ordenar"] as const).map(
    (l) => ({
      nombre: {
        leer: "x ← a[5]",
        contiene: "contiene(lista, x)",
        borrar: "borrar(a, 0)",
        ordenar: "ordenar(a)",
      }[l],
      valor: medirLlamada(l, 1000),
      rotulo: mil(medirLlamada(l, 1000)),
      foco: l === "ordenar",
    }),
  );
  const CODIGO_LLAMADAS: Linea[] = [
    { texto: "x ← a[5]  # una cuenta" },
    { texto: "contiene(lista, x)  # recorre" },
    { texto: "borrar(a, 0)  # corre a todos" },
    { texto: "ordenar(a)  # recorre muchas veces" },
  ];
  const n1000 = (foco: boolean) =>
    grande.lineas.map((l, k): FilaBarra => ({
      nombre: l.texto,
      valor: l.veces,
      rotulo: mil(l.veces),
      foco: foco && k === 2,
    }));
  return [
    {
      titulo,
      filas: filas(0),
      datos: [{ nombre: "Total de pasos", valor: "·" }],
      codigo: codigoEjemplo(),
      texto:
        "Hay una receta. Las líneas sueltas cuestan 1. Un bucle cuesta las veces que se repite por lo que cuesta su cuerpo. Sigue este programa con una lista de 4 valores.",
    },
    {
      titulo,
      filas: filas(1, 0),
      datos: [{ nombre: "Total de pasos", valor: "1" }],
      codigo: codigoEjemplo(0),
      texto: "Una línea suelta: 1.",
    },
    {
      titulo,
      filas: filas(2, 1),
      datos: [{ nombre: "Total de pasos", valor: "5" }],
      codigo: codigoEjemplo(1),
      texto: "Un bucle de n vueltas, con un cuerpo de 1: son n, o sea 4.",
    },
    {
      titulo,
      filas: filas(2, 1),
      datos: [{ nombre: "Total de pasos", valor: "5" }],
      codigo: codigoEjemplo(2),
      texto: "Dos bucles anidados se multiplican: 4 vueltas de 4.",
      predice: {
        enunciado:
          "¿cuántas veces corre la línea de adentro de los dos bucles?",
        respuesta: 16,
        opciones: opciones([8, 16, 4]),
        pista: "Por cada una de las 4 vueltas de afuera, el de adentro da 4.",
      },
    },
    {
      titulo,
      filas: filas(4, 2),
      datos: [{ nombre: "Total de pasos", valor: mil(t.total) }],
      codigo: codigoEjemplo(2),
      texto:
        "Dos bucles seguidos se suman; anidados se multiplican. Total: 1 + n + n² + 1 = n² + n + 2.",
    },
    {
      titulo: "Las mismas líneas, con n = 1000",
      filas: n1000(true),
      datos: [{ nombre: "Total de pasos", valor: mil(grande.total) }],
      codigo: codigoEjemplo(2),
      texto:
        "Con n = 1000 son 1.001.002 pasos, y casi todos son de una línea. Lo pequeño deja de importar cuando n crece.",
    },
    {
      titulo: "Lo que queda de n en cada vuelta",
      filas: barrasMitades.slice(0, 1),
      datos: [{ nombre: "Vueltas", valor: "·" }],
      codigo: CODIGO_MITAD,
      texto: `Hasta 1 quedan ${vueltas.length} divisiones.`,
      predice: {
        enunciado:
          "un bucle divide n entre 2 en cada vuelta. Con n = 1024, ¿cuántas vueltas da?",
        respuesta: vueltas.length,
        opciones: opciones([vueltas.length, 512, 1024]),
        pista: "1024, 512, 256, 128… Cuenta las divisiones hasta llegar a 1.",
      },
    },
    {
      titulo: "Lo que queda de n en cada vuelta",
      filas: barrasMitades,
      datos: [{ nombre: "Vueltas", valor: String(vueltas.length) }],
      codigo: CODIGO_MITAD,
      texto: `Son ${vueltas.length} vueltas para 1024. Si un bucle divide el problema por la mitad, crece muy despacio.`,
    },
    {
      titulo: "Pasos de una sola línea, con 1000 valores",
      filas: lineasCaras.slice(0, 1),
      datos: [{ nombre: "Líneas escritas", valor: "1" }],
      codigo: CODIGO_LLAMADAS,
      texto: "Cuidado con las líneas que parecen de un paso.",
      predice: {
        enunciado: "¿cuánto cuesta la línea ordenar(a) con 1000 valores?",
        respuesta: "miles",
        opciones: [
          { valor: "uno", etiqueta: "1 paso: es una línea" },
          { valor: "miles", etiqueta: "Miles de pasos" },
        ],
        pista: "Alguien tiene que comparar esos 1000 valores.",
      },
    },
    {
      titulo: "Pasos de una sola línea, con 1000 valores",
      filas: lineasCaras,
      datos: [{ nombre: "Líneas escritas", valor: "1 cada una" }],
      codigo: CODIGO_LLAMADAS,
      texto:
        "Una llamada cuesta lo que cuesta por dentro. Es la causa más frecuente de costos escondidos, y volverás a ella al final de la ruta.",
    },
  ];
}

function guionTrampas(): PasoBarras[] {
  const pequena = pasosConstantes(50);
  const sano = new ConHash([3, 11, 20, 29, 38, 47, 56, 65], 9);
  const malo = new ConHash([9, 18, 27, 36, 45, 54, 63, 72], 9);
  const miradas = (h: ConHash, x: number) => h.contar(h.contiene(x));
  const directos = sitiosATocar(sitiosDeUso(true));
  const r1 = contarPrograma("r1", 500);
  const r2 = contarPrograma("r2", 500);
  return [
    {
      titulo: "Con 50 valores: pasos de cada programa",
      filas: [
        { nombre: "100 · n", valor: pequena.a, foco: false },
        { nombre: "n²", valor: pequena.b, foco: true },
      ],
      datos: [{ nombre: "Trampa 1", valor: "Elegir sin medir", activa: true }],
      codigo: [{ texto: "# mide con tus datos, no con la O" }],
      texto:
        "La O predice cómo crece, no cuánto tarda. Con datos pequeños, mide: aquí gana el programa de peor O.",
    },
    {
      titulo: "Miradas para buscar una clave entre 8",
      filas: [
        { nombre: "Claves bien repartidas", valor: miradas(sano, 20) },
        {
          nombre: "Todas en un cajón",
          valor: miradas(malo, 99),
          foco: true,
        },
      ],
      datos: [
        { nombre: "Trampa 2", valor: "Olvidar la condición", activa: true },
      ],
      codigo: [{ texto: "# O(1) esperado: si las claves se reparten" }],
      texto:
        "«Es O(1)» sin más puede ser un O(1) esperado, que se rompe con claves malas.",
      predice: {
        enunciado:
          "esta tabla promete O(1) esperado. Si las 8 claves caen en un solo cajón, ¿cuántas miradas hace?",
        respuesta: miradas(malo, 99),
        opciones: opciones([1, 4, miradas(malo, 99)]),
        pista: "La promesa dependía de que se repartieran.",
      },
    },
    {
      titulo: "Lugares que tocar al cambiar de estructura",
      filas: [
        { nombre: "Usando la interfaz", valor: 1, rotulo: "1, el almacén" },
        { nombre: "Usando mensajes[0]", valor: directos, foco: true },
      ],
      datos: [
        {
          nombre: "Trampa 3",
          valor: "Filtrar la representación",
          activa: true,
        },
      ],
      codigo: [{ texto: "# quitar_primero(), no mensajes[0]" }],
      texto:
        "Si el código de fuera conoce los índices internos, ya no puedes cambiar de estructura.",
    },
    {
      titulo: "Pasos con n = 500",
      filas: [
        { nombre: "R1, 3 líneas", valor: r1, foco: true },
        { nombre: "R2, 10 líneas", valor: r2 },
      ],
      datos: [
        { nombre: "Trampa 4", valor: "Juzgar por las líneas", activa: true },
      ],
      codigo: [{ texto: "# cuenta cuántas veces corre cada línea" }],
      texto: "Menos líneas no significa menos trabajo.",
    },
  ];
}

export const carritos = (precios: number, pedidos: number) => {
  const sin = new Carrito(precios, false);
  const con = new Carrito(precios, true);
  for (let k = 0; k < pedidos; k++) {
    sin.total();
    con.total();
  }
  return { sin, con };
};

export function tarjetasEspacio(n: number): readonly [Tarjeta, Tarjeta] {
  return [
    {
      titulo: "Array de n",
      detalle: "una fila",
      pasos: n,
      columnas: n,
      puntos: n,
      llenos: n,
    },
    {
      titulo: "Matriz de n × n",
      detalle: "n filas",
      pasos: n * n,
      columnas: n,
      puntos: n * n,
      llenos: n * n,
      activa: true,
    },
  ];
}

function guionEspacio(): PasoPuntos[] {
  const CODIGO_MEMORIA: Linea[] = [
    { texto: "a ← array de n valores  # O(n)" },
    { texto: "m ← matriz de n × n  # O(n²)" },
  ];
  const CODIGO_CARRITO: Linea[] = [
    { texto: "función total(carrito):" },
    { texto: "    para cada p en precios: s ← s + p" },
    { texto: "# o guardar un número más:" },
    { texto: "función agregar(carrito, p):" },
    { texto: "    carrito.total ← carrito.total + p", activa: true },
  ];
  const { sin, con } = carritos(100, 1000);
  const dupla = (
    a: { pasos: number; casillas: number },
    b: { pasos: number; casillas: number },
  ): readonly [Tarjeta, Tarjeta] => [
    {
      titulo: "Suma la lista cada vez",
      detalle: `${a.casillas} números guardados`,
      pasos: a.pasos,
      columnas: 10,
      puntos: 100,
      llenos: 100,
      escala: "Cada punto es un número guardado",
    },
    {
      titulo: "Guarda el total",
      detalle: `${b.casillas} números guardados`,
      pasos: b.pasos,
      columnas: 10,
      puntos: 101,
      llenos: 101,
      activa: true,
      escala: "Cada punto es un número guardado",
    },
  ];
  const carrito0 = dupla(
    { pasos: 0, casillas: sin.casillas() },
    { pasos: 0, casillas: con.casillas() },
  );
  return [
    {
      tarjetas: tarjetasEspacio(5),
      codigo: CODIGO_MEMORIA,
      texto:
        "El costo no es solo tiempo. Una estructura ocupa memoria, y también se mide con la O. Aquí, cada punto es un número guardado.",
    },
    {
      tarjetas: tarjetasEspacio(5),
      codigo: CODIGO_MEMORIA,
      texto:
        "100: 10 filas de 10. Si n se duplica, la memoria de la matriz se cuadruplica.",
      predice: {
        enunciado: "con n = 10, ¿cuántos números guarda la matriz?",
        respuesta: 100,
        opciones: opciones([20, 100, 1000]),
        pista: "n filas de n.",
      },
    },
    {
      tarjetas: carrito0,
      codigo: CODIGO_CARRITO,
      texto:
        "A menudo se cambia uno por otro. Un carrito de 100 productos puede sumar la lista cada vez que muestras el total, o gastar un número más para tenerlo listo.",
    },
    {
      tarjetas: carrito0,
      codigo: CODIGO_CARRITO,
      texto: `${mil(sin.pasos)} pasos contra ${mil(con.pasos)}, por un solo número más.`,
      predice: {
        enunciado:
          "si muestras el total 1000 veces, ¿cuántos pasos hace sumar la lista?",
        respuesta: sin.pasos,
        opciones: opciones([100, 1000, sin.pasos]),
        pista: "Cada vez recorre los 100 precios.",
      },
    },
    {
      tarjetas: dupla(
        { pasos: sin.pasos, casillas: sin.casillas() },
        { pasos: con.pasos, casillas: con.casillas() },
      ),
      codigo: CODIGO_CARRITO,
      texto:
        "Una tabla hash hace lo mismo: gasta memoria para ahorrar búsquedas. Este intercambio, memoria por tiempo, aparece en casi todos los temas.",
    },
    {
      tarjetas: tarjetasEspacio(8),
      codigo: CODIGO_MEMORIA,
      mueve: "espacio",
      texto: "Mueve n y mira cómo crece cada una.",
    },
  ];
}

export type CapituloPuntos = "contar" | "espacio";
export type CapituloBarras = "receta" | "trampas";
export type CapituloGrafica =
  "curvas" | "constantes" | "cota" | "promesas" | "tres";
export type Capitulo =
  CapituloPuntos | CapituloBarras | CapituloGrafica | "casos" | "reloj";

export const CAPITULOS_CRECIMIENTO: readonly Capitulo[] = [
  "contar",
  "receta",
  "curvas",
  "constantes",
  "reloj",
  "cota",
  "casos",
  "promesas",
  "tres",
  "espacio",
  "trampas",
];

export const guionPuntos = (c: CapituloPuntos) =>
  c === "contar" ? guionContar() : guionEspacio();
export const guionBarras = (c: CapituloBarras) =>
  c === "receta" ? guionReceta() : guionTrampas();
export const guionGrafica = (c: CapituloGrafica): PasoGrafica[] =>
  ({
    curvas: guionCurvas,
    constantes: guionConstantes,
    cota: guionCota,
    promesas: guionPromesas,
    tres: guionTres,
  })[c]();

export function guionCrecimiento(c: Capitulo): readonly Base[] {
  switch (c) {
    case "contar":
    case "espacio":
      return guionPuntos(c);
    case "receta":
    case "trampas":
      return guionBarras(c);
    case "casos":
      return guionCasos();
    case "reloj":
      return guionReloj();
    default:
      return guionGrafica(c);
  }
}
