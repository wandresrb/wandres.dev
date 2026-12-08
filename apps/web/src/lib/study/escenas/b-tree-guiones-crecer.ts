import { ArbolB, type Evento, type Id, type Instantanea } from "./b-tree";
import { fotoDe, lineas, type PasoB, type Tono } from "./b-tree-foto";
import { FORMA } from "./b-tree-guiones";

export const INSERTAR = [
  "función insertar(x):",
  "    baja hasta la hoja de x",
  "    coloca x en orden",
  "    mientras el nodo desborde:",
  "        parte el nodo en dos",
  "        sube la mediana al padre",
  "    # si no hay padre, nace una raíz",
];

export const BORRAR = [
  "función borrar(x):",
  "    si x está en un nodo interno:",
  "        cámbialo por la clave anterior",
  "    quita la clave de la hoja",
  "    mientras el nodo quede a menos de la mitad:",
  "        pide una clave a un hermano",
  "        o fúndete con él",
];

export interface Opciones {
  preguntar?: boolean;
  leer?: boolean;
}

const sinMarcar = new Map<number, Tono>();

export function pasosInsertar(a: ArbolB, x: number, o: Opciones = {}): PasoB[] {
  const pasos: PasoB[] = [];
  const inicio = a.lecturas;
  const leidos = new Set<Id>();
  const nuevas = new Set<number>([x]);
  const tonos = () =>
    new Map<number, Tono>([...nuevas].map((c) => [c, "foco" as Tono]));
  a.insertar(x, (e: Evento, t: Instantanea) => {
    const lecturas = a.lecturas - inicio;
    if (e.tipo === "leer") {
      leidos.add(e.nodo);
      if (o.leer)
        pasos.push({
          texto: `Baja hasta la hoja que le toca al ${x}: lee un bloque.`,
          foto: fotoDe(t, { leidos, actual: e.nodo }),
          lecturas,
          codigo: lineas(INSERTAR, 1),
        });
    } else if (e.tipo === "colocar") {
      const n = t.nodos.get(e.nodo)!;
      pasos.push({
        texto:
          n.claves.length <= t.max
            ? `La hoja tiene sitio: el ${x} se coloca en orden y listo.`
            : `La hoja ya tenía ${t.max} claves. Con el ${x} son ${n.claves.length}, y en la página solo caben ${t.max}.`,
        foto: fotoDe(t, {
          leidos,
          actual: e.nodo,
          bloques: new Map(
            n.claves.length > t.max ? [[e.nodo, "mal" as Tono]] : [],
          ),
          claves: tonos(),
        }),
        lecturas,
        codigo: lineas(INSERTAR, 2),
      });
    } else if (e.tipo === "lleno") {
      const n = t.nodos.get(e.nodo)!;
      if (o.preguntar)
        pasos.push({
          texto: "El nodo no cabe en su página.",
          foto: fotoDe(t, {
            bloques: new Map([[e.nodo, "mal"]]),
            claves: sinMarcar,
            elegirClaves: true,
          }),
          lecturas,
          predice: {
            enunciado: `el nodo se parte en dos y una clave sube al padre. ¿Cuál? Toca la clave.`,
            respuesta: e.mediana,
            pista:
              n.claves.length % 2
                ? "La del medio: la que deja a cada lado el mismo número de claves."
                : `Sube la del medio. De ${n.claves.length} claves, la número ${n.claves.indexOf(e.mediana) + 1}.`,
          },
          codigo: lineas(INSERTAR, 3),
        });
      pasos.push({
        texto: `La clave del medio es el ${e.mediana}: es la mediana, y va a separar a los dos bloques nuevos.`,
        foto: fotoDe(t, {
          bloques: new Map([[e.nodo, "mal"]]),
          claves: new Map([[e.mediana, "foco"]]),
        }),
        lecturas,
        codigo: lineas(INSERTAR, 3, 4),
      });
    } else if (e.tipo === "partir") {
      nuevas.add(e.mediana);
      pasos.push({
        texto: e.nueva
          ? `No hay padre: nace una raíz nueva con el ${e.mediana}. Es la única forma en que el árbol gana altura. Un B-tree crece desde arriba.`
          : `El ${e.mediana} sube al padre, y las claves de cada lado forman dos bloques.`,
        foto: fotoDe(t, {
          actual: e.padre,
          bloques: new Map([
            [e.izq, "leido"],
            [e.der, "leido"],
          ]),
          claves: new Map([[e.mediana, "foco"]]),
        }),
        lecturas,
        datos: [{ nombre: "bloques escritos", valor: String(a.escrituras) }],
        codigo: lineas(INSERTAR, e.nueva ? 6 : 5),
      });
    }
  });
  return pasos;
}

export function guionInsertar(): PasoB[] {
  const a = ArbolB.con(3, {
    claves: [20],
    hijos: [{ claves: [5, 10, 15] }, { claves: [30, 40] }],
  });
  const inicio = fotoDe(a.foto());
  const uno = pasosInsertar(a, 35, { leer: true });
  a.ponerCero();
  const dos = pasosInsertar(a, 7, { leer: true, preguntar: true });
  return [
    {
      texto:
        "Las claves nuevas siempre entran por una hoja. Primero el caso fácil: insertar 35.",
      foto: inicio,
      lecturas: 0,
      codigo: lineas(INSERTAR),
    },
    ...uno,
    {
      texto: "Ahora insertar 7. Su hoja, [5 | 10 | 15], está llena.",
      foto: fotoDe(a.foto()),
      lecturas: 0,
      codigo: lineas(INSERTAR),
    },
    ...dos,
    {
      texto:
        "Las dos mitades quedan al mismo nivel que antes, y el padre tiene un separador nuevo. Nadie bajó de nivel.",
      foto: fotoDe(a.foto()),
      lecturas: a.lecturas,
      codigo: lineas(INSERTAR),
    },
  ];
}

export function guionCascada(): PasoB[] {
  const a = ArbolB.con(3, {
    claves: [20, 40, 60],
    hijos: [
      { claves: [5, 10, 15] },
      { claves: [25] },
      { claves: [45] },
      { claves: [65] },
    ],
  });
  const inicio = fotoDe(a.foto());
  const pasos = pasosInsertar(a, 7, { preguntar: true });
  return [
    {
      texto:
        "¿Y si el padre también está lleno? Aquí la raíz ya tiene 3 claves. Insertamos 7 otra vez.",
      foto: inicio,
      lecturas: 0,
      codigo: lineas(INSERTAR),
    },
    ...pasos,
    {
      texto: `Una inserción partió 2 bloques y creó la raíz. Todas las hojas siguen al mismo nivel porque el árbol nunca creció por abajo. Altura ${a.altura}.`,
      foto: fotoDe(a.foto()),
      lecturas: a.lecturas,
      datos: [{ nombre: "altura", valor: String(a.altura), activa: true }],
      codigo: lineas(INSERTAR, 6),
    },
  ];
}

export const SECUENCIA = [10, 20, 30, 40, 50, 60, 70];

export function guionSecuencia(): PasoB[] {
  const a = new ArbolB(3);
  const pasos: PasoB[] = [
    {
      texto: `Una secuencia completa, con hasta 3 claves por nodo: ${SECUENCIA.join(", ")}. Van en orden creciente, el peor caso de un árbol binario sin balancear.`,
      foto: fotoDe(a.foto()),
      lecturas: 0,
      codigo: lineas(INSERTAR),
    },
  ];
  for (const x of SECUENCIA) {
    a.ponerCero();
    pasos.push(...pasosInsertar(a, x, { preguntar: true }));
  }
  pasos.push({
    texto: `${SECUENCIA.length} claves en orden: altura ${a.altura}. El árbol binario sin balancear tendría altura ${SECUENCIA.length}, una cadena. Aquí no hay rotaciones: el equilibrio sale de partir y subir.`,
    foto: fotoDe(a.foto()),
    lecturas: a.altura,
    datos: [
      { nombre: "este árbol", valor: `altura ${a.altura}`, activa: true },
      { nombre: "binario, en orden", valor: `altura ${SECUENCIA.length}` },
    ],
    codigo: lineas(INSERTAR),
  });
  return pasos;
}

function pasosBorrar(a: ArbolB, x: number): PasoB[] {
  const pasos: PasoB[] = [];
  const inicio = a.lecturas;
  a.borrar(x, (e, t) => {
    const lecturas = a.lecturas - inicio;
    const ultimo = (
      texto: string,
      nodo: Id,
      linea: number,
      claves?: ReadonlyMap<number, Tono>,
    ) =>
      pasos.push({
        texto,
        foto: fotoDe(t, { actual: nodo, claves }),
        lecturas,
        codigo: lineas(BORRAR, linea),
      });
    if (e.tipo === "quitar") {
      const n = t.nodos.get(e.nodo)!;
      ultimo(
        n.claves.length >= a.minimo
          ? `Quita el ${x}. El bloque sigue a la mitad o más: listo.`
          : `Quita el ${x}. El bloque se queda sin el mínimo de ${a.minimo} ${a.minimo === 1 ? "clave" : "claves"}.`,
        e.nodo,
        3,
      );
    } else if (e.tipo === "reemplazar") {
      ultimo(
        `El ${x} está en un nodo interno y separa dos hijos. No puede irse sin más: lo reemplaza la clave anterior a él, el ${e.por}, que sale de una hoja.`,
        e.nodo,
        2,
        new Map([[e.por, "foco"]]),
      );
    } else if (e.tipo === "pedir") {
      ultimo(
        `Su hermano tiene de sobra. El ${e.sube} sube al padre y el ${e.baja} baja al bloque que se quedó corto. Las claves siguen en orden.`,
        e.nodo,
        5,
        new Map([
          [e.sube, "foco"],
          [e.baja, "foco"],
        ]),
      );
    } else if (e.tipo === "fundir") {
      ultimo(
        `Ningún hermano tiene de sobra. Los dos bloques se funden en uno, y el ${e.baja} baja del padre. Es lo contrario de partir.`,
        e.nodo,
        6,
        new Map([[e.baja, "foco"]]),
      );
    } else if (e.tipo === "encoger") {
      ultimo(
        "La raíz se quedó sin claves y desaparece. El árbol pierde un nivel, igual que lo ganó: por arriba.",
        e.raiz,
        6,
      );
    }
  });
  return pasos;
}

export function guionBorrar(): PasoB[] {
  const a = ArbolB.con(3, FORMA);
  const inicio = fotoDe(a.foto());
  const uno = [...pasosBorrar(a, 5), ...pasosBorrar(a, 10)];
  const dos = pasosBorrar(a, 20);
  const tres = pasosBorrar(a, 40);
  const b = ArbolB.con(3, {
    claves: [30],
    hijos: [{ claves: [10] }, { claves: [50] }],
  });
  const inicioB = fotoDe(b.foto());
  const cuatro = pasosBorrar(b, 10);
  return [
    {
      texto:
        "Borrar es lo delicado. Un bloque no debe quedar por debajo de la mitad, y aquí eso significa al menos 1 clave. Primero el 5, y luego el 10 de esa misma hoja.",
      foto: inicio,
      lecturas: 0,
      codigo: lineas(BORRAR),
    },
    ...uno,
    ...dos,
    ...tres,
    {
      texto:
        "Último caso, en un árbol de dos niveles: fundir deja al padre, la raíz, sin claves.",
      foto: inicioB,
      lecturas: 0,
      codigo: lineas(BORRAR),
    },
    ...cuatro,
  ];
}

export { pasosBorrar };
