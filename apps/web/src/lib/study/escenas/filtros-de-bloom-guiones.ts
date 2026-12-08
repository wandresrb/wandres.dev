import {
  ARCHIVOS,
  LECTURA_US,
  ausenteCon,
  medirLados,
  medirMiradas,
} from "./filtros-de-bloom-medidas";
import {
  ANADIR,
  CONSULTAR,
  HASH,
  VEREDICTOS,
  cuentaDe,
  dentroDe,
  flecha,
  fotoDe,
  lineas,
  lugar,
  nombre,
  num,
  pasosAnadir,
  pasosConsultar,
  pasosPreguntar,
  type EstadoArchivo,
  type Lugar,
  type PasoBloom,
} from "./filtros-de-bloom-foto";

const TOPE = ARCHIVOS * LECTURA_US;
const LLENAR = [
  "ana",
  "eva",
  "elena",
  "luis",
  "rosa",
  "pedro",
  "maria",
  "lucia",
  "carlos",
  "marta",
  "diego",
  "laura",
  "pablo",
  "sofia",
  "hugo",
  "irene",
  "raul",
  "nora",
  "tomas",
  "julia",
  "ivan",
  "clara",
  "omar",
];

const estante = (estados: (a: number) => EstadoArchivo, micros: number) => ({
  archivos: Array.from({ length: ARCHIVOS }, (_, a) => estados(a)),
  micros,
  tope: TOPE,
});

const costo = (abiertos: number) => [
  { nombre: "abiertos", valor: `${abiertos} de ${ARCHIVOS}` },
  {
    nombre: "disco",
    valor: `${num(abiertos * LECTURA_US)} µs`,
    activa: true,
  },
];

const BUSCAR_SIN = [
  "función buscar(clave):",
  "    para cada archivo en disco:",
  "        leer archivo",
  "        si contiene clave:",
  "            devolver valor",
  "    devolver nada",
] as const;

export function guionProblema(): PasoBloom[] {
  const clave = ausenteCon(0);
  const vano = ausenteCon(1);
  return [
    {
      texto: `Una base de datos guarda lo tuyo en ${ARCHIVOS} archivos en disco. Te preguntan si existe la clave ${clave}. No sabes en cuál podría estar.`,
      estante: estante(() => "espera", 0),
      codigo: lineas(BUSCAR_SIN, 0),
      datos: costo(0),
    },
    {
      texto: `Abres el primero. Una lectura de disco tarda unos 100 microsegundos (µs), mucho más que mirar algo en memoria. No está.`,
      estante: estante((a) => (a < 1 ? "vano" : "espera"), LECTURA_US),
      codigo: lineas(BUSCAR_SIN, 2),
      datos: costo(1),
    },
    {
      texto: `Tampoco en el segundo. La lectura salió cara y no sirvió de nada.`,
      estante: estante((a) => (a < 2 ? "vano" : "espera"), 2 * LECTURA_US),
      codigo: lineas(BUSCAR_SIN, 2),
      datos: costo(2),
      predice: {
        enunciado: `si la clave no existe, ¿cuántos archivos debes abrir para estar seguro?`,
        respuesta: ARCHIVOS,
        opciones: [
          { valor: 1, etiqueta: "1" },
          { valor: 10, etiqueta: "10" },
          { valor: ARCHIVOS, etiqueta: String(ARCHIVOS) },
        ],
        pista: "Para decir que no está, hay que descartar todos los sitios.",
      },
    },
    {
      texto: `Los ${ARCHIVOS}, para responder «no existe»: 2 milisegundos. Y casi nunca encuentras nada.`,
      estante: estante(() => "vano", TOPE),
      codigo: lineas(BUSCAR_SIN, 5),
      datos: costo(ARCHIVOS),
    },
    {
      texto: `Imagina una estructura pequeña, en memoria, que por cada archivo te diga «aquí seguro que no está». Sin tocar el disco, descartas los ${ARCHIVOS}.`,
      estante: estante(() => "descartado", 0),
      codigo: lineas(BUSCAR_SIN, 1),
      datos: costo(0),
    },
    {
      texto: `¿Guardar todas las claves en una tabla hash? Funciona, pero ocupa demasiado. Y aquí no hace falta certeza en los dos sentidos.`,
      tarjetas: [
        {
          titulo: "«seguro que no»",
          activa: true,
          filas: [
            ["debe ser", "siempre cierto"],
            ["ahorra", "100 µs"],
          ],
        },
        {
          titulo: "«quizá»",
          filas: [
            ["puede fallar", "a veces"],
            ["si falla, cuesta", "100 µs"],
          ],
        },
      ],
      codigo: lineas(BUSCAR_SIN, 2),
    },
    {
      texto: `Si la estructura duda en un archivo, abres ese y nada más. Con ${vano}: 19 descartados y 1 lectura de más. Ese error se puede pagar.`,
      estante: estante((a) => (a === 7 ? "vano" : "descartado"), LECTURA_US),
      codigo: lineas(BUSCAR_SIN, 2),
      datos: costo(1),
    },
  ];
}

const mil = 11;

export function guionBits(): PasoBloom[] {
  const c = lugar({ m: mil, k: 2 });
  const [t0, t1] = c.f.tiros("gato");
  return [
    {
      texto: `La estructura empieza así: ${mil} casillas con un 0. Un 0 o un 1 es un **bit**, la unidad más pequeña de memoria. Estas ${mil} ocupan menos que una letra y media.`,
      foto: fotoDe(c),
      codigo: lineas(HASH),
      datos: [
        { nombre: "m, los bits", valor: String(mil), activa: true },
        { nombre: "bits a 1", valor: "0" },
      ],
    },
    {
      texto: `¿Cómo llevar una palabra a una casilla? Como en una tabla hash: se vuelve un número y el resto de dividir entre m da la posición. ${cuentaDe(t0!, mil)}.`,
      foto: fotoDe(c, { palabra: "gato", flechas: [flecha(t0!, true)] }),
      codigo: lineas(HASH, 3),
      datos: [{ nombre: nombre(0), valor: "× 31", activa: true }],
    },
    {
      texto: `Una sola casilla por palabra chocaría demasiado. Por eso hay una segunda función: la misma receta, multiplicando por 37. ${cuentaDe(t1!, mil)}.`,
      foto: fotoDe(c, {
        palabra: "gato",
        flechas: [flecha(t0!), flecha(t1!, true)],
      }),
      codigo: lineas(HASH, 3),
      datos: [
        { nombre: nombre(0), valor: "× 31" },
        { nombre: nombre(1), valor: "× 37", activa: true },
      ],
      predice: {
        enunciado: `mañana alguien vuelve a calcular las posiciones de gato. ¿Salen las mismas?`,
        respuesta: "si",
        opciones: [
          { valor: "si", etiqueta: "Sí, siempre" },
          { valor: "no", etiqueta: "Pueden cambiar" },
        ],
        pista: "La receta solo usa las letras y el multiplicador.",
      },
    },
    {
      texto: `Las mismas, siempre. Todo lo que sigue se apoya en eso. Un array de m bits con k funciones así es un **filtro de Bloom**. Aquí m = ${mil} y k = 2.`,
      foto: fotoDe(c, {
        palabra: "gato",
        flechas: [flecha(t0!), flecha(t1!)],
      }),
      codigo: lineas(HASH),
      datos: [
        { nombre: "m, los bits", valor: String(mil) },
        { nombre: "k, las funciones", valor: "2", activa: true },
      ],
    },
  ];
}

export function guionInsertar(): PasoBloom[] {
  const c = lugar({ m: mil, k: 2 });
  const pasos: PasoBloom[] = [
    {
      texto:
        "Añadir una palabra es calcular sus k posiciones y poner esos bits a 1. Nada más.",
      foto: fotoDe(c),
      codigo: lineas(ANADIR),
      datos: [dentroDe(c)],
    },
    ...pasosAnadir(c, "gato", { predecir: [1] }),
    ...pasosAnadir(c, "burro", { predecir: [0] }),
  ];
  pasos.push({
    texto: `Dos palabras pidieron ${c.f.escrituras} escrituras y hay ${c.f.unos()} bits a 1. El filtro no guarda quién encendió qué: las palabras no están en ningún sitio.`,
    foto: fotoDe(c),
    codigo: lineas(ANADIR),
    datos: [dentroDe(c)],
  });
  return pasos;
}

export function guionPreguntar(): PasoBloom[] {
  const c = lugar({ m: mil, k: 2 });
  pasosAnadir(c, "gato", { deGolpe: true });
  pasosAnadir(c, "burro", { deGolpe: true });
  return [
    {
      texto: `Ya entraron gato y burro. Consultar es calcular las mismas posiciones y mirar: un 0 significa «seguro que no»; todos a 1, «quizá».`,
      foto: fotoDe(c),
      codigo: lineas(CONSULTAR),
      datos: [dentroDe(c)],
    },
    ...pasosPreguntar(c, "gato"),
    ...pasosPreguntar(c, "perro"),
    ...pasosPreguntar(c, "tigre"),
  ];
}

const EJEMPLO = ["ana", "eva", "elena"];

const ejemploLleno = () => {
  const c = lugar({ m: 17, k: 3 });
  for (const p of EJEMPLO) pasosAnadir(c, p, { deGolpe: true });
  return c;
};

export function guionEjemplo(): PasoBloom[] {
  const c = lugar({ m: 17, k: 3 });
  const m = medirMiradas();
  const pasos: PasoBloom[] = [
    {
      texto:
        "Un filtro algo mayor, entero: 17 bits y 3 funciones. Tres palabras entran y cuatro preguntan.",
      foto: fotoDe(c),
      codigo: lineas(ANADIR),
      datos: [dentroDe(c)],
    },
    ...pasosAnadir(c, "ana"),
    ...pasosAnadir(c, "eva"),
    ...pasosAnadir(c, "elena"),
  ];
  pasos.push({
    texto: `Quedan ${c.f.unos()} bits a 1, tras ${c.f.escrituras} escrituras: dos bits los pidieron dos palabras.`,
    foto: fotoDe(c),
    codigo: lineas(ANADIR),
    datos: [dentroDe(c)],
  });
  const fila = (palabra: string, respuesta: string, cierto: string) => {
    const todo = c.f.mirarTodo(palabra);
    return [
      palabra,
      todo.map((v) => v.posicion).join(", "),
      todo.map((v) => v.valor).join(", "),
      respuesta,
      cierto,
    ];
  };
  pasos.push(...pasosConsultar(c, "ana"));
  const juan = pasosConsultar(c, "juan");
  juan[0] = {
    ...juan[0]!,
    predice: {
      enunciado: `el primer bit de juan vale 0. ¿Hace falta mirar los otros dos?`,
      respuesta: "no",
      opciones: [
        { valor: "si", etiqueta: "Sí, hay que verlos" },
        { valor: "no", etiqueta: "No, ya está decidido" },
      ],
      pista: "Si juan hubiera entrado, ¿ese bit podría ser 0?",
    },
  };
  pasos.push(...juan, ...pasosConsultar(c, "lucia"));
  const laura = pasosPreguntar(c, "laura");
  pasos.push(...laura);
  pasos.push({
    texto: `La clave que no está suele frenar en el primer 0. Medido con 1.000 palabras y 7 funciones: las presentes miran ${num(m.presentes)} bits; las ausentes, ${num(m.ausentes)}. Las que quieres descartar son las más rápidas.`,
    tabla: {
      columnas: ["Clave", "Posiciones", "Bits", "Respuesta", "¿Es cierto?"],
      filas: [
        fila("ana", "quizá", "sí estaba"),
        fila("juan", "no", "correcto: bastó el primer bit"),
        fila("lucia", "no", "correcto"),
        fila("laura", "quizá", "falso positivo"),
      ],
    },
    codigo: lineas(CONSULTAR),
  });
  return pasos;
}

export function guionFalso(): PasoBloom[] {
  const c = ejemploLleno();
  const palabra = "laura";
  const miradas = c.f.mirarTodo(palabra);
  const flechas = miradas.map((v) => flecha(v));
  const arcos = miradas.map((v) => ({
    palabra: c.f.duenos![v.posicion]![0]!,
    destino: v.posicion,
  }));
  const tonos = Object.fromEntries(
    miradas.map((v) => [v.posicion, "foco" as const]),
  );
  const primero = miradas[0]!.posicion;
  return [
    {
      texto:
        "Pintemos cada bit con la palabra que lo encendió. El filtro real no sabe esto: es un truco de esta clase.",
      foto: fotoDe(c, { pintar: true }),
      codigo: lineas(CONSULTAR),
      datos: [dentroDe(c)],
    },
    {
      texto: `Pregunta por ${palabra}. Mira dónde caen sus flechas.`,
      foto: fotoDe(c, { palabra, flechas, pintar: true }),
      codigo: lineas(CONSULTAR, 3),
      predice: {
        enunciado: `${palabra} nunca entró. ¿Qué responderá el filtro?`,
        respuesta: "quiza",
        opciones: [
          { valor: "no", etiqueta: "Seguro que no" },
          { valor: "quiza", etiqueta: "Quizá" },
        ],
        pista: "El filtro no sabe quién entró: solo mira si hay un 0.",
      },
    },
    {
      texto: `Quizá. Sus ${miradas.length} bits están a 1, y cada uno lo encendió otra palabra: ${arcos.map((a) => `${a.destino} fue ${a.palabra}`).join(", ")}. Entre todas fabricaron a ${palabra} sin querer.`,
      foto: fotoDe(c, {
        palabra,
        flechas,
        pintar: true,
        arcos,
        tonos,
        veredicto: VEREDICTOS.falso,
      }),
      codigo: lineas(CONSULTAR, 5),
      predice: {
        enunciado: `¿qué palabra encendió el bit ${primero}?`,
        respuesta: arcos[0]!.palabra,
        opciones: EJEMPLO.map((p) => ({ valor: p, etiqueta: p })),
        pista: `Mira el nombre bajo el bit ${primero}.`,
      },
    },
    {
      texto:
        "Ahora quita la pintura: esto es lo que ve el filtro de verdad. Bits, sin nombres. Por eso no puede distinguir a laura de una palabra que sí entró.",
      foto: fotoDe(c, {
        palabra,
        flechas,
        dentro: [],
        veredicto: VEREDICTOS.quiza,
      }),
      codigo: lineas(CONSULTAR, 5),
    },
  ];
}

export function guionLado(): PasoBloom[] {
  const c = lugar({ m: 17, k: 3 });
  const pasos: PasoBloom[] = [];
  pasos.push({
    ...pasosAnadir(c, "elena", { deGolpe: true })[0]!,
    texto:
      "elena entra y deja sus tres bits a 1. Falta probar algo fuerte: que nunca le dirá «seguro que no».",
  });
  for (const p of ["ana", "eva", "luis"]) pasosAnadir(c, p, { deGolpe: true });
  const tiros = c.f.tiros("elena");
  pasos.push({
    texto:
      "Entran más palabras. Mira el código de añadir: solo escribe unos. Ninguna operación escribe un 0, así que un bit encendido sigue encendido para siempre.",
    foto: fotoDe(c, {
      tonos: Object.fromEntries(tiros.map((t) => [t.posicion, "foco"])),
    }),
    codigo: lineas(ANADIR, 3),
    datos: [dentroDe(c), { nombre: "bits apagados", valor: "0", activa: true }],
  });
  pasos.push({
    texto:
      "Las funciones son deterministas: elena cae siempre en los mismos bits. Consultar mira justo esos.",
    foto: fotoDe(c, {
      palabra: "elena",
      flechas: tiros.map((t) => flecha(t)),
    }),
    codigo: lineas(CONSULTAR, 2),
    predice: {
      enunciado:
        "con todo esto, ¿puede el filtro responderle «seguro que no» a elena?",
      respuesta: "no",
      opciones: [
        { valor: "si", etiqueta: "Sí, si se llena mucho" },
        { valor: "no", etiqueta: "No, en ningún caso" },
      ],
      pista:
        "Sus bits se encendieron, nada los apaga y siempre mira los mismos.",
    },
  });
  const l = medirLados();
  pasos.push({
    texto: `No existe ese camino. Medido: ${num(l.n)} palabras añadidas, todas consultadas. Y ${num(l.preguntas)} ausentes, para ver el otro lado.`,
    tarjetas: [
      {
        titulo: "Falsos negativos",
        activa: true,
        filas: [
          ["dijo no a algo que estaba", `${l.negativos} de ${num(l.n)}`],
          ["cuándo", "nunca"],
        ],
      },
      {
        titulo: "Falsos positivos",
        filas: [
          [
            "dijo quizá a algo ausente",
            `${num(l.positivos)} de ${num(l.preguntas)}`,
          ],
          ["cuándo", "a veces"],
        ],
      },
    ],
    codigo: lineas(CONSULTAR),
  });
  const pendientes = LLENAR.filter((p) => !c.dentro.includes(p));
  while (c.f.unos() < c.f.m && pendientes.length)
    pasosAnadir(c, pendientes.shift()!, { deGolpe: true });
  pasos.push({
    texto: `Un filtro se equivoca hacia un solo lado, y cuanto más se llena, más. Metimos ${c.dentro.length} palabras en estos 17 bits.`,
    foto: fotoDe(c, { dentro: [] }),
    codigo: lineas(ANADIR, 3),
    datos: [dentroDe(c)],
    predice: {
      enunciado:
        "con todos los bits a 1, ¿qué responde a una palabra cualquiera?",
      respuesta: "quiza",
      opciones: [
        { valor: "no", etiqueta: "Seguro que no" },
        { valor: "quiza", etiqueta: "Quizá" },
      ],
      pista: "Para decir no necesita encontrar un 0.",
    },
  });
  const mira = c.f.mirarTodo("zorro");
  pasos.push({
    texto:
      "Quizá, siempre. Sigue sin mentir, pero ya no sirve de nada. La tasa de error no es fija: crece con cada inserción.",
    foto: fotoDe(c, {
      palabra: "zorro",
      flechas: mira.map((v) => flecha(v)),
      veredicto: VEREDICTOS.quiza,
      dentro: [],
    }),
    codigo: lineas(CONSULTAR, 5),
    datos: [dentroDe(c)],
  });
  return pasos;
}

export function guionAgrandar(): PasoBloom[] {
  const c = ejemploLleno();
  const grande: Lugar = { f: c.f.conOtroTamano(34), dentro: [...c.dentro] };
  const perdida = EJEMPLO.find((p) => !grande.f.consultar(p).quiza)!;
  const todo = grande.f.mirarTodo(perdida);
  const antes = c.f.tiros(perdida);
  return [
    {
      texto: `Este filtro se llena. La idea obvia: doblarlo a 34 bits y seguir.`,
      foto: fotoDe(c),
      codigo: lineas(CONSULTAR, 2),
      datos: [dentroDe(c)],
    },
    {
      texto: `Los bits viejos se quedan donde están. Las claves no se pueden volver a calcular: el filtro no las guardó.`,
      foto: fotoDe(grande),
      codigo: lineas(CONSULTAR, 2),
      datos: [dentroDe(grande)],
      predice: {
        enunciado: `${perdida} entró cuando m era 17. Con m = 34, ¿sus posiciones siguen siendo ${antes.map((t) => t.posicion).join(", ")}?`,
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "Sí, son las mismas" },
          { valor: "no", etiqueta: "No, cambió el mod" },
        ],
        pista: "La posición es el resto de dividir entre m.",
      },
    },
    {
      texto: `El mismo hash con otro m da otro resto: ${todo.map((t) => cuentaDe(t, 34)).join("; ")}. Alguno cae en un 0.`,
      foto: fotoDe(grande, {
        palabra: perdida,
        flechas: todo.map((v) => flecha(v)),
        tonos: Object.fromEntries(
          todo.filter((v) => !v.valor).map((v) => [v.posicion, "mal"]),
        ),
        veredicto: VEREDICTOS.negativo,
      }),
      codigo: lineas(CONSULTAR, 4),
      datos: [{ nombre: "respuesta", valor: "seguro que no" }],
    },
    {
      texto: `${perdida} sí entró y el filtro jura que no: la promesa se rompió. Pasa igual si cambias la semilla de las funciones. Para agrandar hay que reconstruir, y para eso necesitas las claves en otro sitio.`,
      foto: fotoDe(grande, {
        palabra: perdida,
        flechas: todo.map((v) => flecha(v)),
        veredicto: VEREDICTOS.negativo,
      }),
      codigo: lineas(CONSULTAR, 4),
    },
  ];
}
