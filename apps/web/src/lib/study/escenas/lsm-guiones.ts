import {
  ESCRITURA,
  duracion,
  escribirPaginas,
  type Patron,
} from "./b-tree-disco";
import { mil } from "./b-tree-foto";
import { opciones } from "./crecimiento-tipos";
import { Lsm, mezclar, type Entrada } from "./lsm";
import {
  fotoLsm,
  ficha,
  lineas,
  nombreTabla,
  type FilaLsm,
  type FotoLsm,
  type PasoLsm,
  type TonoFicha,
} from "./lsm-foto";

export const ESCRIBIR = [
  "función poner(k, v):",
  "    añade (k, v) al registro en disco",
  "    guarda (k, v) en la memtable",
  "    si la memtable está llena:",
  "        vuélcala a una SSTable nueva",
  "        borra el registro",
];

export const LEER = [
  "función leer(k):",
  "    mira la memtable",
  "    para cada SSTable, de nueva a vieja:",
  "        busca k en ella",
  "        si aparece: devolver lo que encontró",
  "    devolver no está",
];

export const BORRAR = [
  "función borrar(k):",
  "    poner(k, lápida)",
  "",
  "# leer: si encuentra una lápida, no está",
];

export const MEZCLAR = [
  "función compactar(nueva, vieja):",
  "    mientras quede algo:",
  "        toma la clave menor de las dos",
  "        si está en las dos: gana la nueva",
  "        si es una lápida y no hay nada más viejo:",
  "            descártala",
  "        si no: escríbela en la salida",
];

const dispersas = (valor: number) => ({
  valor,
  rotulo: "Escrituras en sitios dispersos",
  nota: "un B-tree haría una por cada dato",
});

type Op = readonly [string, number | null];

export const UNO: readonly Op[] = [
  ["c", 1],
  ["a", 2],
  ["b", 3],
];
export const DOS: readonly Op[] = [
  ["a", 9],
  ["b", null],
  ["d", 4],
];

const aplicar = (l: Lsm, [k, v]: Op) =>
  v === null ? l.borrar(k) : l.poner(k, v);

export function dosTablas() {
  const l = new Lsm(3);
  UNO.forEach((o) => aplicar(l, o));
  l.volcar();
  DOS.forEach((o) => aplicar(l, o));
  l.volcar();
  return l;
}

const entradaTexto = (e: Entrada) =>
  `${e.clave}=${e.valor === null ? "✝" : e.valor}`;

export function guionEscribir(): PasoLsm[] {
  const l = new Lsm(3);
  const pasos: PasoLsm[] = [
    {
      texto:
        "Un B-tree escribe en su sitio, en páginas repartidas por el disco. Si recibes muchas más escrituras que lecturas, como registros, métricas o mensajes, ese es el cuello de botella. Aquí va la otra idea: juntar y escribir de golpe.",
      foto: fotoLsm(l),
      contador: dispersas(0),
      codigo: lineas(ESCRIBIR),
    },
  ];
  const escribir = (o: Op) => {
    const e = aplicar(l, o);
    const tono = new Map<number, TonoFicha>([[e.id, "foco"]]);
    pasos.push({
      texto:
        l.memtable.length === 1 && l.tablas.length === 0
          ? `Escribes ${entradaTexto(e)}. Va a una estructura ordenada en memoria, por ejemplo un skiplist, que verás más adelante: es la memtable. El disco solo anota la línea al final de un registro.`
          : e.valor === null
            ? `Borras b. Se escribe como un dato más, ${entradaTexto(e)}: ya verás por qué.`
            : `Escribes ${entradaTexto(e)}. Mira la memtable: cada dato entra en su lugar por clave, y el registro los deja como llegaron.`,
      foto: fotoLsm(l, { tonos: tono, activa: "memtable" }),
      contador: dispersas(0),
      datos: [
        { nombre: "en memoria", valor: String(l.memtable.length) },
        { nombre: "en SSTables", valor: String(l.ocupadas) },
      ],
      codigo: lineas(ESCRIBIR, 1, 2),
    });
  };
  const volcar = (preguntar: boolean) => {
    if (preguntar)
      pasos.push({
        texto: "La memtable se llenó: toca pasarla a disco de una sola vez.",
        foto: fotoLsm(l, { activa: "memtable" }),
        contador: dispersas(0),
        predice: {
          enunciado: "¿en qué orden quedan las entradas en el archivo?",
          respuesta: "orden",
          opciones: [
            { valor: "llegada", etiqueta: "como llegaron: c, a, b" },
            { valor: "orden", etiqueta: "ordenadas: a, b, c" },
          ],
          pista:
            "El archivo sale de la memtable, y la memtable ya está ordenada.",
        },
        codigo: lineas(ESCRIBIR, 3),
      });
    const t = l.volcar();
    pasos.push({
      texto: preguntar
        ? `Se vuelca todo seguido a un archivo nuevo, una SSTable (sorted string table): claves ordenadas, y nadie la modifica nunca más. El registro ya no hace falta y se borra.`
        : `Otra SSTable, encima de la anterior. La SSTable 1 sigue intacta, con a=2 y b=3: lo nuevo no toca lo viejo.`,
      foto: fotoLsm(l, { activa: `t${t.id}` }),
      contador: dispersas(0),
      datos: [
        { nombre: "en memoria", valor: "0" },
        { nombre: "en SSTables", valor: String(l.ocupadas) },
      ],
      codigo: lineas(ESCRIBIR, 4, 5),
    });
  };
  UNO.forEach(escribir);
  volcar(true);
  DOS.forEach(escribir);
  volcar(false);
  pasos.push({
    texto:
      "Seis escrituras del usuario, cero saltos por el disco. Dos archivos escritos de un tirón.",
    foto: fotoLsm(l),
    contador: dispersas(0),
    datos: [{ nombre: "un B-tree", valor: "6 sitios", activa: true }],
    codigo: lineas(ESCRIBIR),
  });
  return pasos;
}

const ZONA = 64;
const VISTA = 6;

function pasosCabezal(patron: Patron): PasoLsm[] {
  const c = ESCRITURA.disco;
  const r = escribirPaginas(c, VISTA, patron, ZONA);
  let ns = 0;
  let previo = -2;
  const codigo = [
    "para cada página:",
    "    si no sigue a la anterior: salta",
    "    escribe",
  ];
  return r.posiciones.map((p, k) => {
    const salta = p !== previo + 1;
    ns += (salta ? c.salto : 0) + c.pagina;
    previo = p;
    return {
      texto:
        k === 0
          ? patron === "dispersas"
            ? `Página ${k + 1}: el cabezal se mueve hasta allí. Eso es lo caro en un disco mecánico: ${duracion(c.salto)} supuestos por salto.`
            : "Primera página: un salto para llegar a la zona libre."
          : salta
            ? `Página ${k + 1}, en otro sitio: otro salto.`
            : `Página ${k + 1}, justo la siguiente: no se mueve nada, ${duracion(c.pagina)}.`,
      tira: {
        total: ZONA,
        leidos: r.posiciones.slice(0, k + 1),
        actual: p,
        pie: "El recuadro es el cabezal. El número dice el orden de escritura.",
      },
      contador: {
        valor: ns / 1_000_000,
        rotulo: "Milisegundos gastados",
        nota: "tiempos supuestos",
      },
      codigo: lineas(codigo, salta ? 1 : 2),
    };
  });
}

export function guionSecuencial(): PasoLsm[] {
  const dispersas = pasosCabezal("dispersas");
  const seguidas = pasosCabezal("seguidas");
  const p = 1000;
  const medir = (m: "disco" | "ssd", patron: Patron) =>
    escribirPaginas(ESCRITURA[m], p, patron, 5000);
  const filas = (["disco", "ssd"] as const).flatMap((m) => [
    {
      nombre: `${ESCRITURA[m].rotulo}, dispersas`,
      valor: medir(m, "dispersas").ns,
      rotulo: duracion(medir(m, "dispersas").ns),
    },
    {
      nombre: `${ESCRITURA[m].rotulo}, seguidas`,
      valor: medir(m, "seguidas").ns,
      rotulo: duracion(medir(m, "seguidas").ns),
      foco: true,
    },
  ]);
  const veces = medir("disco", "dispersas").ns / medir("disco", "seguidas").ns;
  return [
    {
      texto:
        "Aquí se mide por qué el LSM escribe de golpe. Primero, 6 páginas repartidas por un disco mecánico, como las de un B-tree.",
      tira: { total: ZONA, leidos: [] },
      contador: {
        valor: 0,
        rotulo: "Milisegundos gastados",
        nota: "tiempos supuestos",
      },
      codigo: lineas([
        "para cada página:",
        "    si no sigue a la anterior: salta",
        "    escribe",
      ]),
    },
    ...dispersas,
    {
      texto: "Ahora las mismas 6 páginas, escritas una detrás de otra.",
      tira: { total: ZONA, leidos: [] },
      contador: {
        valor: 0,
        rotulo: "Milisegundos gastados",
        nota: "tiempos supuestos",
      },
      predice: {
        enunciado: "¿cuántas veces salta el cabezal?",
        respuesta: 1,
        opciones: opciones([1, 3, 6]),
        pista:
          "Llega una vez a la zona libre, y después cada página sigue a la anterior.",
      },
      codigo: lineas([
        "para cada página:",
        "    si no sigue a la anterior: salta",
        "    escribe",
      ]),
    },
    ...seguidas,
    {
      texto: `Con 1000 páginas, en el disco mecánico lo seguido va ${mil(Math.round(veces))} veces más rápido. Un SSD no tiene cabezal, pero tampoco puede sobrescribir en sitio: trabaja por bloques grandes, y lo disperso lo frena y lo desgasta. Un LSM convierte escrituras al azar en escrituras seguidas.`,
      titulo:
        "Escribir 1000 páginas, con costos supuestos por salto y por página",
      filas,
      tabla: {
        columnas: ["Supuesto", "Por salto", "Por página"],
        filas: (["disco", "ssd"] as const).map((m) => [
          ESCRITURA[m].rotulo,
          duracion(ESCRITURA[m].salto),
          duracion(ESCRITURA[m].pagina),
        ]),
      },
      codigo: lineas([
        "para cada página:",
        "    si no sigue a la anterior: salta",
        "    escribe",
      ]),
    },
  ];
}

const RECUPERAR = [
  "función arrancar():",
  "    memtable ← vacía",
  "    para cada línea del registro:",
  "        guárdala en la memtable",
];

export function guionRegistro(): PasoLsm[] {
  const l = new Lsm(3);
  l.poner("x", 1);
  l.poner("y", 2);
  const llena = fotoLsm(l, { activa: "memtable" });
  const pasos: PasoLsm[] = [
    {
      texto:
        "Hay un riesgo evidente. Tienes x=1 e y=2 confirmados, y están en memoria, sin SSTable.",
      foto: llena,
      codigo: lineas(RECUPERAR),
    },
  ];
  l.apagar();
  pasos.push({
    texto: "Se va la luz. La memtable desaparece.",
    foto: fotoLsm(l, { mal: "memtable" }),
    predice: {
      enunciado: "al volver, ¿se perdieron x=1 e y=2?",
      respuesta: "no",
      opciones: [
        { valor: "si", etiqueta: "sí, estaban en memoria" },
        { valor: "no", etiqueta: "no, siguen en el registro" },
      ],
      pista:
        "Mira la fila de abajo: cada escritura se anotó en disco antes de confirmarse.",
    },
    codigo: lineas(RECUPERAR, 1),
  });
  l.recuperar();
  pasos.push({
    texto:
      "El arranque relee el registro de principio a fin y reconstruye la memtable. Anotar al final de un archivo es seguido y barato, y por eso se puede hacer en cada escritura.",
    foto: fotoLsm(l, { activa: "memtable" }),
    codigo: lineas(RECUPERAR, 2, 3),
  });
  l.poner("z", 3);
  l.volcar();
  pasos.push({
    texto:
      "El registro solo sirve para recuperar la memtable. Cuando se vuelca, sus datos ya viven en una SSTable y el registro se descarta.",
    foto: fotoLsm(l),
    codigo: lineas(RECUPERAR),
  });
  return pasos;
}

const sitioDe = (s: "memtable" | number) =>
  s === "memtable" ? "memtable" : `t${s}`;

export function pasosLeer(
  l: Lsm,
  k: string,
  preguntar: boolean,
  sinRegistro = true,
): PasoLsm[] {
  const antes = l.lecturas;
  const res = l.leer(k);
  const pasos: PasoLsm[] = [];
  const filas = fotoLsm(l, { sinRegistro }).filas.map((f) => f.id);
  const responde = res.entrada ? sitioDe(res.miradas.at(-1)!.sitio) : "ninguna";
  if (preguntar)
    pasos.push({
      texto: `Leer ${k}.`,
      foto: fotoLsm(l, {
        sinRegistro,
        elegibles: [...filas.filter((f) => f !== "registro")],
      }),
      contador: { valor: 0, rotulo: "Archivos abiertos" },
      predice: {
        enunciado: `¿qué fila responde? Toca la primera que tenga ${k}.`,
        respuesta: responde,
        pista:
          "Se mira de arriba abajo, de lo más nuevo a lo más viejo, y gana lo primero que aparezca.",
      },
      codigo: lineas(LEER, 0),
    });
  let abiertos = 0;
  res.miradas.forEach((m, i) => {
    const id = sitioDe(m.sitio);
    const ultimo = i === res.miradas.length - 1;
    if (m.sitio !== "memtable") abiertos++;
    const tonos = new Map<number, TonoFicha>(
      m.entrada
        ? [[m.entrada.id, m.entrada.valor === null ? "mal" : "foco"]]
        : [],
    );
    pasos.push({
      texto:
        m.sitio === "memtable"
          ? m.entrada
            ? `Está en la memtable: ${entradaTexto(m.entrada)}. Ni se toca el disco.`
            : `La memtable no tiene ${k}. Sin costo de disco.`
          : m.entrada
            ? m.entrada.valor === null
              ? `${nombreDe(l, m.sitio)} tiene una lápida de ${k}. Responde «no está» y se detiene: lo que haya debajo es más viejo.`
              : `${nombreDe(l, m.sitio)} tiene ${entradaTexto(m.entrada)}. Es lo más nuevo que existe, y lo de abajo ya no importa.`
            : `${nombreDe(l, m.sitio)} no tiene ${k}. Está ordenada, así que una búsqueda binaria lo dice enseguida. Sigue bajando.`,
      foto: fotoLsm(l, { sinRegistro, activa: id, tonos }),
      contador: { valor: abiertos, rotulo: "Archivos abiertos" },
      codigo: lineas(
        LEER,
        m.sitio === "memtable" ? 1 : ultimo && m.entrada ? 4 : 3,
      ),
    });
  });
  if (!res.entrada)
    pasos.push({
      texto: `Se acabaron los archivos: ${k} no está. Una clave ausente es lo más caro: obliga a mirarlos todos.`,
      foto: fotoLsm(l, { sinRegistro }),
      contador: { valor: l.lecturas - antes, rotulo: "Archivos abiertos" },
      codigo: lineas(LEER, 5),
    });
  return pasos;
}

const nombreDe = (l: Lsm, id: number) =>
  nombreTabla(l.tablas.find((t) => t.id === id)!);

export function guionLeer(): PasoLsm[] {
  const l = dosTablas();
  return [
    {
      texto:
        "Una clave puede estar en varios sitios, y gana la versión más reciente. Por eso se lee de lo nuevo a lo viejo, y arriba está lo último que se escribió.",
      foto: fotoLsm(l, { sinRegistro: true }),
      contador: { valor: 0, rotulo: "Archivos abiertos" },
      codigo: lineas(LEER),
    },
    ...pasosLeer(l, "a", true),
    ...pasosLeer(l, "c", true),
    ...pasosLeer(l, "e", false),
  ];
}

export function guionLapida(): PasoLsm[] {
  const l = new Lsm(3);
  l.poner("a", 1);
  l.poner("b", 2);
  l.volcar();
  l.poner("a", 3);
  l.volcar();
  const antes = fotoLsm(l, { sinRegistro: true });
  const borrada = l.borrar("b");
  const lectura = l.leer("b");
  return [
    {
      texto:
        "Quieres borrar b, pero sigue en un archivo que nadie puede modificar. No hay nada que borrar: solo puedes escribir algo nuevo.",
      foto: antes,
      codigo: lineas(BORRAR),
    },
    {
      texto:
        "Así que borrar escribe una marca, la lápida (✝), como cualquier otra escritura.",
      foto: fotoLsm(l, {
        sinRegistro: true,
        tonos: new Map([[borrada.id, "mal"]]),
        activa: "memtable",
      }),
      predice: {
        enunciado: "abajo sigue b=2. ¿Qué responde leer(b)?",
        respuesta: "nada",
        opciones: [
          { valor: "2", etiqueta: "2" },
          { valor: "nada", etiqueta: "no está" },
        ],
        pista: "Leer se detiene en lo primero que encuentra, de arriba abajo.",
      },
      codigo: lineas(BORRAR, 1),
    },
    {
      texto:
        "No está. La lápida aparece antes que el valor viejo y lo tapa. El b=2 sigue ocupando sitio, hasta que algo lo limpie.",
      foto: fotoLsm(l, {
        sinRegistro: true,
        tonos: new Map([[borrada.id, "mal"]]),
        activa: "memtable",
      }),
      datos: [
        { nombre: "leer(a)", valor: String(l.leer("a").valor) },
        {
          nombre: "leer(b)",
          valor: lectura.valor === null ? "no está" : "?",
          activa: true,
        },
      ],
      codigo: lineas(BORRAR, 3),
    },
  ];
}

function fotoMezcla(
  a: { rotulo: string; entradas: readonly Entrada[]; i: number },
  b: { rotulo: string; entradas: readonly Entrada[]; i: number },
  salida: readonly Entrada[],
  muertas: ReadonlySet<number>,
  foco: ReadonlySet<number>,
  mal: ReadonlySet<number>,
): FotoLsm {
  const tono = (e: Entrada): TonoFicha =>
    mal.has(e.id) ? "mal" : foco.has(e.id) ? "foco" : "normal";
  const fila = (
    id: string,
    rotulo: string,
    entradas: readonly Entrada[],
  ): FilaLsm => ({
    id,
    rotulo,
    zona: "disco",
    fichas: entradas
      .filter((e) => !muertas.has(e.id) && !salida.includes(e))
      .map((e) => ficha(e, tono(e))),
  });
  return {
    filas: [
      fila("nueva", a.rotulo, a.entradas),
      fila("vieja", b.rotulo, b.entradas),
      {
        id: "salida",
        rotulo: "SSTable compactada",
        zona: "disco",
        activa: true,
        fichas: salida.map((e) => ficha(e, foco.has(e.id) ? "foco" : "normal")),
      },
    ],
  };
}

export function guionCompactar(): PasoLsm[] {
  const l = dosTablas();
  const [n, v] = l.tablas as [
    (typeof l.tablas)[number],
    (typeof l.tablas)[number],
  ];
  const { pasos: mezcla } = mezclar(n.entradas, v.entradas, true);
  const a = { rotulo: nombreTabla(n), entradas: n.entradas, i: 0 };
  const b = { rotulo: nombreTabla(v), entradas: v.entradas, i: 0 };
  const salida: Entrada[] = [];
  const muertas = new Set<number>();
  const vacio = new Set<number>();
  const tablaFinal = n.entradas.length + v.entradas.length;
  const pasos: PasoLsm[] = [
    {
      texto: `Sin más, las SSTable se acumulan y cada lectura mira más archivos. Compactar mezcla dos archivos en uno. Como están ordenados, basta recorrerlos a la vez, como quien junta dos mazos de cartas ordenados.`,
      foto: fotoMezcla(a, b, salida, muertas, vacio, vacio),
      contador: { valor: tablaFinal, rotulo: "Entradas en disco" },
      codigo: lineas(MEZCLAR),
    },
  ];
  mezcla.forEach((m, k) => {
    const cabezas = new Set(
      [m.nueva, m.vieja]
        .filter((e): e is Entrada => Boolean(e))
        .map((e) => e.id),
    );
    const ocupadas = tablaFinal - muertas.size;
    if (k === 1)
      pasos.push({
        texto: `Las dos primeras cartas son ${[m.nueva, m.vieja].map((e) => entradaTexto(e!)).join(" y ")}.`,
        foto: fotoMezcla(a, b, salida, muertas, cabezas, vacio),
        contador: { valor: ocupadas, rotulo: "Entradas en disco" },
        predice: {
          enunciado:
            "no hay ningún archivo más viejo que estos dos. ¿Qué sale a la tabla nueva?",
          respuesta: "nada",
          opciones: [
            { valor: "b3", etiqueta: "b=3" },
            { valor: "lapida", etiqueta: "la lápida" },
            { valor: "nada", etiqueta: "nada" },
          ],
          pista: "La lápida gana a b=3, y ya no queda nada debajo que tapar.",
        },
        codigo: lineas(MEZCLAR, 3, 4),
      });
    else
      pasos.push({
        texto: `Compara ${[m.nueva, m.vieja]
          .filter(Boolean)
          .map((e) => entradaTexto(e!))
          .join(" con ")}.`,
        foto: fotoMezcla(a, b, salida, muertas, cabezas, vacio),
        contador: { valor: ocupadas, rotulo: "Entradas en disco" },
        codigo: lineas(MEZCLAR, 2),
      });
    if (m.sale) salida.push(m.sale);
    const mal = new Set(m.descartadas.map((e) => e.id));
    pasos.push({
      texto: m.sale
        ? m.descartadas.length
          ? `Misma clave: gana la nueva, ${entradaTexto(m.sale)}, y ${entradaTexto(m.descartadas[0]!)} se descarta.`
          : `${entradaTexto(m.sale)} es la menor: sale a la tabla nueva.`
        : `La lápida y el valor viejo desaparecen los dos. Ya hicieron su trabajo.`,
      foto: fotoMezcla(
        a,
        b,
        salida,
        muertas,
        new Set(m.sale ? [m.sale.id] : []),
        mal,
      ),
      contador: { valor: ocupadas, rotulo: "Entradas en disco" },
      codigo: lineas(MEZCLAR, m.sale ? 6 : 5),
    });
    m.descartadas.forEach((e) => muertas.add(e.id));
  });
  const c = l.compactar()!;
  pasos.push({
    texto: `Quedan a=9, c=1 y d=4: ${c.tabla.entradas.length} entradas frente a ${tablaFinal}, sin ninguna lápida. Los dos archivos viejos se borran. Es un costo proporcional a su tamaño: hay que reescribirlos.`,
    foto: fotoLsm(l, { sinRegistro: true, activa: `t${c.tabla.id}` }),
    contador: { valor: l.ocupadas, rotulo: "Entradas en disco" },
    codigo: lineas(MEZCLAR),
  });
  return pasos;
}

export function guionTemprana(error: boolean): PasoLsm[] {
  const l = new Lsm(2);
  l.lapidaTemprana = error;
  l.poner("k", 1);
  l.poner("m", 2);
  l.volcar();
  l.poner("z", 3);
  l.volcar();
  l.borrar("k");
  l.volcar();
  const inicio = fotoLsm(l, { sinRegistro: true });
  const [ta, tb] = l.tablas;
  const c = l.compactar()!;
  const lectura = l.leer("k");
  const pasos: PasoLsm[] = [
    {
      texto: `Hay tres archivos. El de arriba tiene la lápida de k, y el de abajo, el valor viejo k=1. Vamos a compactar solo los dos de arriba: ${nombreTabla(ta!)} y ${nombreTabla(tb!)}.`,
      foto: inicio,
      codigo: lineas(MEZCLAR),
    },
    {
      texto: "Llega la lápida a la mezcla.",
      foto: inicio,
      predice: {
        enunciado: "¿se puede tirar aquí la lápida de k?",
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "sí, ya se compactó" },
          { valor: "no", etiqueta: "no, queda algo debajo" },
        ],
        pista:
          "Una lápida se tira cuando no queda ningún archivo más viejo con esa clave.",
      },
      codigo: lineas(MEZCLAR, 4),
    },
    {
      texto: error
        ? "Con el error activado se tiró. La lápida ya no está."
        : "Se queda: mientras exista un archivo más viejo, sigue tapando el k=1.",
      foto: fotoLsm(l, { sinRegistro: true, activa: `t${c.tabla.id}` }),
      codigo: lineas(MEZCLAR, 4, 6),
    },
    {
      texto: error
        ? `Leer k baja hasta el archivo viejo y responde ${lectura.valor}. La clave borrada resucitó.`
        : "Leer k encuentra la lápida y responde «no está». Correcto. Activa el error arriba y compara.",
      foto: fotoLsm(l, {
        sinRegistro: true,
        mal: error ? `t${l.tablas.at(-1)!.id}` : undefined,
        tonos: new Map(
          lectura.entrada ? [[lectura.entrada.id, error ? "mal" : "foco"]] : [],
        ),
      }),
      datos: [
        {
          nombre: "leer(k)",
          valor: lectura.valor === null ? "no está" : String(lectura.valor),
          activa: true,
        },
      ],
      codigo: lineas(LEER, 4),
    },
  ];
  return pasos;
}
