import { opciones } from "./crecimiento-tipos";
import {
  CON_PREFIJO,
  Objetos,
  SHA,
  caminoDe,
  construir,
  encadenar,
  medirMerkle,
  pruebaDe,
  raizDe,
  verificar,
} from "./merkle";
import {
  fotoDe,
  id,
  type BloqueF,
  type FotoGit,
  type PasoM,
  type Tono,
} from "./merkle-foto";
import { TROZOS } from "./merkle-guiones";
import { conCodigo, num } from "./persistente-foto";

const VERIFICAR = [
  "función verificar(trozo, hermanos, raiz):",
  "    h ← hash(trozo)",
  "    para cada hermano en hermanos:",
  "        h ← hash(h + hermano)",
  "    devolver h = raiz",
];

const PREFIJOS = [
  "función hoja(trozo):",
  '    devolver hash("0" + trozo)',
  "función nodo(a, b):",
  '    devolver hash("1" + a + b)',
];

const GUARDAR = [
  "función guardar(contenido):",
  "    nombre ← hash(contenido)",
  "    si nombre no existe: escribirlo",
  "    devolver nombre",
];

const ENCADENAR = [
  "función bloque(anterior, transacciones):",
  "    raiz ← construir(transacciones)",
  "    devolver hash(anterior + raiz)",
];

const TAMANOS = [8, 32, 128, 512, 2048, 8192];

export const guionCosto = () => conCodigo(pasosCosto(), VERIFICAR);

function pasosCosto(): PasoM[] {
  const m = medirMerkle(TAMANOS);
  const eje = m.map((x) => num(x.n));
  const uno = m.at(-1)!;
  const medida = {
    forma: "linea" as const,
    eje,
    ejeNombre: "trozos",
    series: [
      {
        nombre: "hashes de una prueba",
        foco: true,
        valores: m.map((x) => x.prueba),
      },
      {
        nombre: "comparados para hallar un cambio",
        valores: m.map((x) => x.comparados),
      },
    ],
  };
  return [
    {
      texto: `Medido en árboles reales: cada vez que los trozos se multiplican por 4, una prueba solo crece 2 hashes. Con ${num(uno.n)} trozos son ${uno.prueba}.`,
      titulo: "Medido en árboles de hasta 8.192 trozos",
      medida,
    },
    {
      texto: `Hallar el trozo distinto entre dos copias también crece así: ${uno.comparados} comparaciones con ${num(uno.n)} trozos. El árbol guarda ${num(uno.guardados)} hashes: unos 2n. Eso es lo que cuesta.`,
      titulo: "Medido en árboles de hasta 8.192 trozos",
      medida,
      datos: [
        { nombre: "trozos", valor: num(uno.n) },
        { nombre: "prueba", valor: String(uno.prueba), activa: true },
        { nombre: "guardados", valor: num(uno.guardados) },
      ],
    },
    {
      texto:
        "Cada condición importa. El O(log n) de la persistencia supone un árbol balanceado, y recuerda que su memoria crece con cada cambio.",
      tabla: {
        columnas: ["Operación", "Persistente", "Merkle"],
        filas: [
          ["leer", "O(log n) en cualquier versión", "—"],
          ["cambiar", "O(log n) nodos nuevos", "O(log n) hashes recalculados"],
          ["verificar un trozo", "—", "O(log n) hashes"],
          ["memoria", "crece con cada cambio", "unos 2n hashes"],
        ],
      },
    },
  ];
}

export const guionRompe = () => conCodigo(pasosRompe(), PREFIJOS);

function pasosRompe(): PasoM[] {
  const n = construir(TROZOS);
  const verdad = raizDe(n);
  const falso = [...TROZOS];
  falso[4] = "ríx";
  const nf = construir(falso);
  const delAtacante = raizDe(nf);
  const prueba = pruebaDe(nf, 4);
  const v = verificar(falso[4]!, prueba);

  const cuatro = ["ana", "beto", "cami", "dani"];
  const n4 = construir(cuatro);
  const dos = [n4[0]![0]! + n4[0]![1]!, n4[0]![2]! + n4[0]![3]!];
  const n2 = construir(dos);
  const p4 = construir(cuatro, CON_PREFIJO);
  const p2 = construir(dos, CON_PREFIJO);
  const conocida = (hash: string, tono: Tono = "normal") => ({
    hash,
    rotulo: "raíz publicada",
    tono,
  });
  return [
    {
      texto: `Merkle demuestra que unos datos corresponden a una raíz. Mira: un atacante cambia un trozo, rehace todo el árbol y te entrega su raíz, ${delAtacante}.`,
      foto: fotoDe(falso, nf, {
        publicada: {
          hash: delAtacante,
          rotulo: "raíz del atacante",
          tono: "foco",
        },
        tonosTrozo: { 4: "mal" },
        tonos: Object.fromEntries(prueba.map((h) => [id(h), "foco" as Tono])),
      }),
      datos: [
        { nombre: "prueba calculada", valor: v.raiz, activa: true },
        { nombre: "raíz que te dio", valor: delAtacante },
      ],
    },
    {
      texto: `Su prueba es perfecta contra su raíz. Lo único que la delata es la raíz verdadera, ${verdad}, y esa confianza debe venir de fuera: de quien publica, de un sitio firmado.`,
      foto: fotoDe(falso, nf, {
        publicada: conocida(verdad, "mal"),
        tonosTrozo: { 4: "mal" },
        tonos: { [id({ nivel: 3, i: 0 })]: "mal" },
        signos: { [id({ nivel: 3, i: 0 })]: "≠" },
      }),
      datos: [
        { nombre: "raíz del atacante", valor: delAtacante, activa: true },
        { nombre: "raíz verdadera", valor: verdad },
      ],
    },
    {
      texto:
        "Otro hueco: las hojas y los nodos se calculan igual, h(texto). Aquí hay 4 trozos, y las cajas de arriba son hash de lo que tienen debajo.",
      foto: fotoDe(cuatro, n4, { publicada: conocida(raizDe(n4)) }),
    },
    {
      texto:
        "La misma. Tu verificador cree que recibió un archivo de 2 trozos, y son nodos internos disfrazados.",
      predice: {
        enunciado: `Un atacante inventa un archivo de 2 trozos: «${dos[0]}» y «${dos[1]}», las hojas pegadas. ¿Qué raíz da?`,
        respuesta: "misma",
        opciones: [
          { valor: "misma", etiqueta: `La misma: ${raizDe(n4)}` },
          { valor: "otra", etiqueta: "Otra distinta" },
        ],
        pista: "h(a + b) es justo lo que calculó el nodo de arriba.",
      },
      foto: fotoDe(cuatro, n4, { publicada: conocida(raizDe(n4)) }),
    },
    {
      texto: `Míralo: el árbol de 2 trozos acaba en la misma raíz, ${raizDe(n2)}.`,
      foto: fotoDe(dos, n2, {
        publicada: conocida(raizDe(n4)),
        tonosTrozo: { 0: "mal", 1: "mal" },
        tonos: { [id({ nivel: 1, i: 0 })]: "mal" },
        signos: { [id({ nivel: 1, i: 0 })]: "=" },
      }),
      datos: [
        { nombre: "raíz del archivo falso", valor: raizDe(n2), activa: true },
      ],
    },
    {
      texto: `Las implementaciones serias añaden un prefijo distinto a cada tipo: un 0 delante de una hoja y un 1 delante de un nodo. Con eso, el archivo real da ${raizDe(p4)} y el falso ${raizDe(p2)}.`,
      foto: fotoDe(dos, p2, {
        publicada: conocida(raizDe(p4)),
        tonos: { [id({ nivel: 1, i: 0 })]: "foco" },
        signos: { [id({ nivel: 1, i: 0 })]: "≠" },
      }),
      datos: [
        { nombre: "archivo real", valor: raizDe(p4) },
        { nombre: "archivo falso", valor: raizDe(p2), activa: true },
      ],
    },
  ];
}

const FILA = { commit: 0, carpeta: 1, archivo: 3 } as const;

function fotoGit(
  o: Objetos,
  nuevos: ReadonlySet<string>,
  bajas: ReadonlySet<string>,
): FotoGit {
  return {
    objetos: [...o.guardados.values()].map((v) => ({
      ...v,
      fila: bajas.has(v.hash) || v.nombre === "léeme" ? 2 : FILA[v.tipo],
      tono: nuevos.has(v.hash) ? ("foco" as Tono) : ("normal" as Tono),
    })),
  };
}

export const guionGit = () => conCodigo(pasosGit(), GUARDAR);

function pasosGit(): PasoM[] {
  const o = new Objetos();
  const sub = new Set<string>();
  const version = (b: string, nombre: string, padre?: string) => {
    const antes = new Set(o.guardados.keys());
    const leeme = o.archivo("léeme", "hola");
    const a = o.archivo("a", "uno");
    const fb = o.archivo("b", b);
    const src = o.carpeta("src", [
      ["a", a],
      ["b", fb],
    ]);
    sub.add(src);
    const raiz = o.carpeta("raíz", [
      ["léeme", leeme],
      ["src", src],
    ]);
    const c = o.commit(nombre, raiz, padre);
    return {
      c,
      nuevos: new Set([...o.guardados.keys()].filter((h) => !antes.has(h))),
    };
  };
  const c1 = version("dos", "commit 1");
  const uno = fotoGit(o, new Set(), sub);
  const c2 = version("tres", "commit 2", c1.c);
  const dos = fotoGit(o, c2.nuevos, sub);
  const c3 = version("dos", "commit 3", c2.c);
  const tres = fotoGit(o, c3.nuevos, sub);
  return [
    {
      texto:
        "Git une las dos ideas. Cada archivo y carpeta es un objeto, y su nombre es el hash de su contenido. Una carpeta guarda los hashes de lo que tiene dentro, y un commit, una foto del proyecto, apunta a una carpeta: es un árbol de hashes.",
      git: uno,
      datos: [{ nombre: "objetos guardados", valor: String(c1.nuevos.size) }],
    },
    {
      texto: "Míralo en el dibujo.",
      git: uno,
      predice: {
        enunciado:
          "Cambia solo el archivo b. ¿Cuántos objetos nuevos guarda git?",
        respuesta: c2.nuevos.size,
        opciones: opciones([1, 4, 6]),
        pista:
          "Cambia b, y con él la carpeta que lo nombra, y la que nombra a esa.",
      },
    },
    {
      texto:
        "Cuatro: el camino hasta la raíz, igual que en la copia de camino. léeme y a se comparten solos, porque un objeto idéntico tiene el mismo hash.",
      git: dos,
      datos: [
        {
          nombre: "objetos nuevos",
          valor: String(c2.nuevos.size),
          activa: true,
        },
        { nombre: "compartidos", valor: "2" },
      ],
    },
    {
      texto: "Míralo en el dibujo.",
      git: dos,
      predice: {
        enunciado:
          "Vuelves a poner en b el texto de antes. ¿Cuántos objetos nuevos guarda git?",
        respuesta: c3.nuevos.size,
        opciones: opciones([1, 3, 4]),
        pista:
          "Todo el contenido ya existe, salvo el commit, que nombra a su padre.",
      },
    },
    {
      texto:
        "Solo el commit. El contenido ya existía, con el mismo hash: lo idéntico se comparte solo. Es compartir y verificar a la vez.",
      git: tres,
      datos: [
        {
          nombre: "objetos nuevos",
          valor: String(c3.nuevos.size),
          activa: true,
        },
        { nombre: "objetos guardados", valor: String(o.guardados.size) },
      ],
    },
  ];
}

const LOTES = [
  ["ana→beto 5", "beto→cami 2"],
  ["cami→dani 1", "dani→ana 3"],
  ["ana→cami 4", "beto→ana 1"],
];

export const guionCadena = () => conCodigo(pasosCadena(), ENCADENAR);

function pasosCadena(): PasoM[] {
  const buena = encadenar(LOTES);
  const lotes = LOTES.map((l) => [...l]);
  lotes[0]![0] = "ana→beto 50";
  const mala = encadenar(lotes);
  const ver = (c: typeof buena, k: number): BloqueF[] =>
    c.map((b, i) => ({
      ...b,
      tono: i < k ? "mal" : "normal",
    }));
  const pasos: PasoM[] = [
    {
      texto:
        "Una cadena de bloques también es esto. Cada bloque guarda sus transacciones en un árbol de Merkle, y su cabecera lleva la raíz de ese árbol y el hash del bloque anterior.",
      cadena: ver(buena, 0),
      datos: [{ nombre: "último hash", valor: buena.at(-1)!.hash }],
    },
    {
      texto:
        "Cambia la raíz del bloque 1 y, con ella, su hash. El bloque 2 nombra ese hash.",
      predice: {
        enunciado:
          "Cambias 5 por 50 en una transacción del bloque 1. ¿Cuántos hashes de bloque cambian?",
        respuesta: mala.filter((b, i) => b.hash !== buena[i]!.hash).length,
        opciones: opciones([1, 2, 3]),
        pista: "Cada bloque incluye el hash del anterior.",
      },
      cadena: ver(buena, 0),
    },
  ];
  mala.forEach((_, k) => {
    pasos.push({
      texto:
        k === mala.length - 1
          ? `El último hash pasa de ${buena.at(-1)!.hash} a ${mala.at(-1)!.hash}. Todos conocen el bueno: cambiar el pasado se nota al final de la cadena.`
          : `El bloque ${k + 1} tiene otro hash, y el siguiente ya no coincide.`,
      cadena: mala.map((b, i) => ({
        ...(i <= k ? b : buena[i]!),
        tono: i <= k ? "mal" : "normal",
        roto: i === k + 1,
      })),
      datos: [
        { nombre: "publicado", valor: buena.at(-1)!.hash },
        {
          nombre: "bloques alterados",
          valor: String(k + 1),
          activa: true,
        },
      ],
    });
  });
  const p = pruebaDe(construir(LOTES[0]!), 0);
  pasos.push({
    texto: `Y un monedero pequeño, que no guarda transacciones, comprueba una con su prueba de inclusión: aquí ${p.length} hash, contra la raíz de la cabecera. Es lo que hace Bitcoin.`,
    cadena: ver(buena, 0),
    datos: [
      { nombre: "hashes de la prueba", valor: String(p.length), activa: true },
    ],
  });
  return pasos;
}

export const guionUsos = () => conCodigo(pasosUsos(), VERIFICAR);

function pasosUsos(): PasoM[] {
  const n = construir(TROZOS);
  const falso = [...TROZOS];
  falso[5] = "avx";
  const prueba = pruebaDe(n, 5);
  const v = verificar(falso[5]!, prueba, SHA);
  const conocida = {
    hash: raizDe(n),
    rotulo: "raíz del torrent",
    tono: "normal" as Tono,
  };
  return [
    {
      texto: `BitTorrent verifica trozos llegados de desconocidos. Un par te manda ${falso[5]} en el sexto trozo: su prueba da ${v.raiz}, no ${raizDe(n)}. Tiras solo ese trozo y lo pides a otro.`,
      foto: fotoDe(falso, n, {
        publicada: { ...conocida, tono: "mal" },
        tonosTrozo: { 5: "mal" },
        signosTrozo: { 5: "≠" },
        tonos: Object.fromEntries(
          caminoDe(8, 5).map((p) => [id(p), "foco" as Tono]),
        ),
      }),
      datos: [
        { nombre: "trozos a repetir", valor: "1 de 8", activa: true },
        { nombre: "sin árbol", valor: "8 de 8" },
      ],
    },
    {
      texto:
        "Certificate Transparency publica los certificados de los sitios web en registros que cualquiera puede auditar. El registro es un árbol de Merkle: solo crece, y una raíz publicada impide borrar nada sin que se note.",
      foto: fotoDe(TROZOS, n, {
        publicada: { ...conocida, rotulo: "raíz firmada" },
        tonos: { [id({ nivel: 3, i: 0 })]: "foco" },
      }),
      tarjetas: [
        {
          titulo: "Auditar el registro",
          filas: [["comprobar una entrada", "log n hashes"]],
        },
      ],
    },
    {
      texto:
        "La sincronización entre réplicas es lo que viste al comparar dos copias: bases como Cassandra envían hashes, no datos, hasta encontrar la rama que difiere.",
      tabla: {
        columnas: ["Sistema", "Para qué usa el árbol"],
        filas: [
          ["git", "nombrar y compartir objetos"],
          ["Bitcoin", "probar una transacción"],
          ["BitTorrent", "rechazar un trozo malo"],
          ["Certificate Transparency", "auditar un registro"],
          ["Cassandra", "reparar réplicas"],
        ],
      },
    },
  ];
}

export const guionLlevar = () => conCodigo(pasosLlevar(), GUARDAR);

function pasosLlevar(): PasoM[] {
  const n = construir(TROZOS);
  const git = guionGit().at(-1)!;
  return [
    {
      texto:
        "Compartir lo que no cambió da versiones baratas: un cambio copia solo el camino hasta la raíz, y por eso los nodos publicados no se tocan nunca.",
      tarjetas: [
        {
          titulo: "Copia de camino",
          activa: true,
          filas: [
            ["un cambio", "O(log n) nodos"],
            ["nodo publicado", "no se toca"],
          ],
        },
      ],
    },
    {
      texto:
        "Un árbol de Merkle resume unos datos en un hash, y permite verificar una parte con log n hashes.",
      foto: fotoDe(TROZOS, n, {
        tonos: { [id({ nivel: 3, i: 0 })]: "foco" },
      }),
    },
    {
      texto:
        "Git une las dos ideas: identifica cada objeto por su contenido, y lo idéntico se comparte solo.",
      git: git.git,
    },
  ];
}
