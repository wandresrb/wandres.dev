import { FiltroContador, tasaFormula } from "./filtros-de-bloom";
import {
  ARCHIVOS,
  LECTURA_US,
  ausenteCon,
  discoReal,
  medirAdversario,
  medirAperturas,
  medirMemoria,
  medirRechazos,
  medirSiExisten,
  medirTasa,
} from "./filtros-de-bloom-medidas";
import {
  ANADIR,
  CONSULTAR,
  VEREDICTOS,
  dentroDe,
  flecha,
  fotoDe,
  lineas,
  lugar,
  num,
  pasosAnadir,
  pct,
  tonosDe,
  type EstadoArchivo,
  type Lugar,
  type PasoBloom,
} from "./filtros-de-bloom-foto";

const MB = 1_000_000;
const MILLON = 1_000_000;

const areaDe = (tam: number) => ({
  filtro: (MILLON * 10) / 8 / MB,
  claves: (MILLON * tam) / MB,
});

export function guionMemoria(): PasoBloom[] {
  const real = medirMemoria();
  const a = areaDe(32);
  return [
    {
      texto: `Un millón de claves de 32 bytes, guardadas enteras. Cada cuadro es 1 MB: ${num(a.claves)} MB. Y aún faltaría lo que gasta una tabla hash en cubetas.`,
      area: { filtro: 0, claves: a.claves },
      datos: [
        { nombre: "n, las claves", valor: num(MILLON) },
        {
          nombre: "claves",
          valor: `${num(a.claves)} MB`,
          activa: true,
        },
      ],
      codigo: lineas(MEMORIA),
    },
    {
      texto: `El mismo millón en un filtro de 10 bits por clave: ${num(a.filtro)} MB. La regla práctica es esa: 10 bits por clave y 7 funciones dan un error cercano al 1 %.`,
      area: a,
      datos: [
        { nombre: "filtro", valor: `${num(a.filtro)} MB`, activa: true },
        { nombre: "claves", valor: `${num(a.claves)} MB` },
      ],
      codigo: lineas(MEMORIA, 1),
      predice: {
        enunciado:
          "si cada clave midiera 200 bytes, ¿cuánto pesaría el filtro?",
        respuesta: "igual",
        opciones: [
          { valor: "igual", etiqueta: "Lo mismo" },
          { valor: "mas", etiqueta: "Seis veces más" },
        ],
        pista: "¿Qué guarda el filtro de cada clave?",
      },
    },
    {
      texto: `Lo mismo: de cada clave solo quedan sus bits. Medido con 1.000 claves reales de 32 bytes: ${num(real.bytesFiltro)} bytes de filtro contra ${num(real.bytesClaves)} de claves, y ${pct(real.medida)} de error medido.`,
      area: a,
      datos: [
        {
          nombre: "filtro",
          valor: `${num(real.bytesFiltro)} B`,
          activa: true,
        },
        { nombre: "claves", valor: `${num(real.bytesClaves)} B` },
        { nombre: "error", valor: pct(real.medida) },
      ],
      codigo: lineas(MEMORIA, 1),
    },
    {
      texto:
        "Cambia el tamaño de la clave y mira qué se mueve. Se cambia certeza por memoria, y el cambio es enorme.",
      area: a,
      codigo: lineas(MEMORIA, 0),
      mando: {
        nombre: "Bytes por clave",
        min: 8,
        max: 200,
        salto: 8,
        inicial: 32,
        rotulo: (v) => `${v} bytes`,
        aplicar: (v) => {
          const x = areaDe(v);
          return {
            area: x,
            datos: [
              { nombre: "filtro", valor: `${num(x.filtro)} MB`, activa: true },
              { nombre: "claves", valor: `${num(x.claves)} MB` },
              {
                nombre: "ahorro",
                valor: `${num(x.claves / x.filtro, 0)} veces`,
              },
            ],
          };
        },
      },
    },
  ];
}

const MEMORIA = [
  "memoria_claves ← n × bytes_por_clave",
  "memoria_filtro ← n × 10 bits",
] as const;

const APAGAR = [
  "función borrar_mal(filtro, clave):",
  "    para cada i en 1..k:",
  "        p ← hash_i(clave) mod m",
  "        filtro.bits[p] ← 0   # el error",
] as const;

const ejemploLleno = () => {
  const c = lugar({ m: 17, k: 3 });
  for (const p of ["ana", "eva", "elena"]) pasosAnadir(c, p, { deGolpe: true });
  return c;
};

export function guionBorrar(conError: boolean): PasoBloom[] {
  const c = ejemploLleno();
  const ana = c.f.tiros("ana");
  const elena = c.f.tiros("elena");
  const comun = ana.find((t) => elena.some((e) => e.posicion === t.posicion))!;
  if (!conError)
    return [
      {
        texto:
          "Oculta los nombres: ¿qué palabras hay aquí? El filtro no puede responder. Solo contesta preguntas, así que no se pueden listar sus claves.",
        foto: fotoDe(c, { dentro: [] }),
        codigo: lineas(CONSULTAR),
        datos: [dentroDe(c)],
      },
      {
        texto: `Ahora quieres borrar ana. Sus bits son ${ana.map((t) => t.posicion).join(", ")}. El bit ${comun.posicion} lo pintamos: también es de elena.`,
        foto: fotoDe(c, {
          pintar: true,
          palabra: "ana",
          flechas: ana.map((t) => flecha(t)),
        }),
        codigo: lineas(APAGAR),
        predice: {
          enunciado:
            "si apagas los bits de ana, ¿qué responderá el filtro por elena?",
          respuesta: "no",
          opciones: [
            { valor: "quiza", etiqueta: "Quizá, sigue igual" },
            { valor: "no", etiqueta: "Seguro que no" },
          ],
          pista: `Elena necesita el bit ${comun.posicion} a 1.`,
        },
      },
      {
        texto:
          "Compruébalo: activa el interruptor de arriba y apaga los bits tú. Un filtro de verdad no trae esta operación.",
        foto: fotoDe(c, { pintar: true, palabra: "ana" }),
        codigo: lineas(APAGAR),
      },
    ];
  const pasos: PasoBloom[] = [
    {
      texto: "Interruptor activado: el filtro va a apagar los bits de ana.",
      foto: fotoDe(c, {
        pintar: true,
        palabra: "ana",
        flechas: ana.map((t) => flecha(t)),
        tonos: tonosDe(
          ana.map((t) => t.posicion),
          "foco",
        ),
      }),
      codigo: lineas(APAGAR, 3),
      datos: [dentroDe(c)],
    },
  ];
  c.f.apagar("ana");
  c.dentro.splice(c.dentro.indexOf("ana"), 1);
  pasos.push({
    texto: `Apagados. Ana ya no está, pero el bit ${comun.posicion} se fue con ella. Elena sigue añadida.`,
    foto: fotoDe(c, { pintar: true, tonos: { [comun.posicion]: "mal" } }),
    codigo: lineas(APAGAR, 3),
    datos: [dentroDe(c)],
  });
  const todo = c.f.mirarTodo("elena");
  pasos.push({
    texto: `Pregunta por elena: el bit ${comun.posicion} vale 0. Dice «seguro que no» de una palabra que está. Eso es un falso negativo, lo único que el filtro prometía que nunca pasaría.`,
    foto: fotoDe(c, {
      pintar: true,
      palabra: "elena",
      flechas: todo.map((v) => flecha(v)),
      tonos: { [comun.posicion]: "mal" },
      veredicto: VEREDICTOS.negativo,
    }),
    codigo: lineas(CONSULTAR, 4),
  });
  pasos.push({
    texto:
      "Por eso un filtro de Bloom no borra. En una base LSM da igual: sus archivos en disco nunca cambian, y cada filtro se crea una vez.",
    foto: fotoDe(c, { pintar: true, tonos: { [comun.posicion]: "mal" } }),
    codigo: lineas(CONSULTAR),
  });
  return pasos;
}

const CONTADOR = [
  "función añadir(filtro, clave):",
  "    para cada p en posiciones(clave):",
  "        contador[p] ← contador[p] + 1",
  "función borrar(filtro, clave):",
  "    para cada p en posiciones(clave):",
  "        contador[p] ← contador[p] − 1",
] as const;

function lugarDe(c: FiltroContador): Lugar {
  return { f: c.filtro, dentro: [] };
}

export function guionContador(): PasoBloom[] {
  const c = new FiltroContador(17, 3);
  const nombres = ["ana", "eva", "elena"];
  for (const p of nombres) c.anadir(p);
  const base = () => ({ ...lugarDe(c), dentro: nombres });
  const ana = c.filtro.tiros("ana").map((t) => t.posicion);
  const doble = ana.find((p) => c.contadores[p] === 2)!;
  const foto = (extra: Parameters<typeof fotoDe>[1]) =>
    fotoDe(base(), { contadores: true, ...extra });
  const pasos: PasoBloom[] = [
    {
      texto: `Si de verdad necesitas borrar, cambia cada bit por un contador pequeño. Añadir suma 1. Las mismas tres palabras: el contador ${doble} vale 2, porque lo pidieron ana y elena.`,
      foto: foto({ tonos: { [doble]: "foco" } }),
      codigo: lineas(CONTADOR, 2),
    },
    {
      texto: "Ahora borras ana.",
      foto: foto({
        palabra: "ana",
        flechas: c.filtro.tiros("ana").map((t) => flecha(t)),
      }),
      codigo: lineas(CONTADOR, 5),
      predice: {
        enunciado: `¿cuánto valdrá el contador ${doble}? Toca la respuesta.`,
        respuesta: 1,
        opciones: [
          { valor: 0, etiqueta: "0" },
          { valor: 1, etiqueta: "1" },
          { valor: 2, etiqueta: "2" },
        ],
        pista: "Borrar resta 1 en cada posición.",
      },
    },
  ];
  c.borrar("ana");
  nombres.splice(0, 1);
  pasos.push({
    texto: `Baja a 1: elena sigue a salvo. El contador recuerda cuántas palabras dependen de esa posición. Un bit no podía.`,
    foto: foto({ tonos: { [doble]: "foco" } }),
    codigo: lineas(CONTADOR, 5),
  });
  const r = new FiltroContador(17, 3);
  for (const p of ["ana", "eva", "elena"]) r.anadir(p);
  const diego = r.filtro.tiros("diego");
  const fotoR = (extra: Parameters<typeof fotoDe>[1]) =>
    fotoDe(
      { f: r.filtro, dentro: ["ana", "eva", "elena"] },
      { contadores: true, ...extra },
    );
  pasos.push({
    texto: `El riesgo: borrar lo que nunca entró. diego no está, pero sus bits ${diego.map((t) => t.posicion).join(", ")} están encendidos por otras palabras.`,
    foto: fotoR({
      palabra: "diego",
      flechas: diego.map((t) => flecha(t)),
    }),
    codigo: lineas(CONTADOR, 5),
    predice: {
      enunciado: "si restas 1 en las posiciones de diego, ¿le pasa algo a ana?",
      respuesta: "si",
      opciones: [
        { valor: "si", etiqueta: "Sí, puede perderse" },
        { valor: "no", etiqueta: "No, diego no estaba" },
      ],
      pista: "Esos contadores eran de ana.",
    },
  });
  r.borrar("diego");
  const todo = r.filtro.mirarTodo("ana");
  pasos.push({
    texto:
      "Un falso negativo, otra vez. Solo se puede borrar lo que se sabe que está.",
    foto: fotoR({
      palabra: "ana",
      flechas: todo.map((v) => flecha(v)),
      tonos: tonosDe(
        todo.filter((v) => !v.valor).map((v) => v.posicion),
        "mal",
      ),
      veredicto: VEREDICTOS.negativo,
    }),
    codigo: lineas(CONSULTAR, 4),
  });
  pasos.push({
    texto:
      "El precio, además: cada posición pasa de 1 bit a unos 4. Con 10 bits por clave eran 1,25 MB por millón; con contadores, 5.",
    filas: [
      { nombre: "filtro de bits", valor: 1.25, rotulo: "1,25 MB" },
      { nombre: "con contadores", valor: 5, rotulo: "5 MB", foco: true },
    ],
    titulo: "Un millón de claves",
    codigo: lineas(CONTADOR),
  });
  return pasos;
}

const CON_FILTRO = [
  "función buscar(clave):",
  "    para cada archivo en disco:",
  "        si archivo.filtro dice no: siguiente",
  "        leer archivo",
  "        si contiene clave:",
  "            devolver valor",
  "    devolver nada",
] as const;

const TOPE = ARCHIVOS * LECTURA_US;

function recorrerDisco(clave: string) {
  const { filtros, claves } = discoReal();
  const estados: EstadoArchivo[] = Array.from(
    { length: ARCHIVOS },
    () => "espera",
  );
  let abiertos = 0;
  for (let a = 0; a < ARCHIVOS; a++) {
    if (!filtros[a]!.consultar(clave).quiza) {
      estados[a] = "descartado";
      continue;
    }
    abiertos++;
    if (claves[a]!.includes(clave)) {
      estados[a] = "encontrada";
      break;
    }
    estados[a] = "vano";
  }
  return { estados, abiertos };
}

const estanteDe = (estados: readonly EstadoArchivo[], abiertos: number) => ({
  archivos: estados,
  micros: abiertos * LECTURA_US,
  tope: TOPE,
});

const costoDe = (abiertos: number, descartados: number) => [
  { nombre: "descartados", valor: String(descartados) },
  { nombre: "abiertos", valor: String(abiertos) },
  { nombre: "disco", valor: `${num(abiertos * LECTURA_US)} µs`, activa: true },
];

export function guionAhorro(): PasoBloom[] {
  const { filtros, claves } = discoReal();
  const clave = ausenteCon(0);
  const vano = ausenteCon(1);
  const a = medirAperturas();
  const dentroQuince = claves[14]!.find((p) =>
    filtros.slice(0, 14).every((f) => !f.consultar(p).quiza),
  )!;
  const r0 = recorrerDisco(clave);
  const r1 = recorrerDisco(vano);
  const r2 = recorrerDisco(dentroQuince);
  const descartados = (e: readonly EstadoArchivo[]) =>
    e.filter((v) => v === "descartado").length;
  const parcial = (n: number): EstadoArchivo[] =>
    r0.estados.map((e, i) => (i < n ? e : "espera"));
  return [
    {
      texto:
        "Vuelve a los 20 archivos. Ahora cada uno lleva su filtro en memoria: 10 bits por clave y 7 funciones, construidos con sus 500 claves reales. La regla es simple: ante un «no», ahorras el trabajo; ante un «quizá», lo haces igual y compruebas.",
      estante: estanteDe(parcial(0), 0),
      codigo: lineas(CON_FILTRO, 2),
      datos: costoDe(0, 0),
    },
    {
      texto: `Llega ${clave}, que no existe. Los filtros de los dos primeros archivos dicen «seguro que no». Ni se abren.`,
      estante: estanteDe(parcial(2), 0),
      codigo: lineas(CON_FILTRO, 2),
      datos: costoDe(0, 2),
      predice: {
        enunciado:
          "con un error del 1 % por filtro, ¿cuántos archivos se abren de media?",
        respuesta: "dos-decimas",
        opciones: [
          { valor: "dos-decimas", etiqueta: "0,2" },
          { valor: "dos", etiqueta: "2" },
          { valor: "veinte", etiqueta: "20" },
        ],
        pista: "20 × 0,01.",
      },
    },
    {
      texto: `Esta vez ninguno: 20 descartes en memoria y 0 µs de disco. Medido con ${num(a.preguntas)} claves ausentes: ${num(a.media, 2)} archivos de media, unos ${num(a.media * LECTURA_US, 0)} µs. Sin filtros eran 2.000.`,
      estante: estanteDe(r0.estados, 0),
      codigo: lineas(CON_FILTRO, 6),
      datos: costoDe(0, ARCHIVOS),
    },
    {
      texto: `${vano} tampoco existe, pero un filtro dice quizá. Se abre ese archivo, no está y se sigue. El falso positivo costó 100 µs; la respuesta sigue siendo correcta.`,
      estante: estanteDe(r1.estados, r1.abiertos),
      codigo: lineas(CON_FILTRO, 3),
      datos: costoDe(r1.abiertos, descartados(r1.estados)),
    },
    {
      texto: `¿Y si la clave sí existe, en el archivo 15? Los 14 anteriores se descartan, el 15 dice quizá y la lectura confirma. El filtro no cambia la respuesta: solo evita trabajo inútil.`,
      estante: estanteDe(r2.estados, r2.abiertos),
      codigo: lineas(CON_FILTRO, 5),
      datos: costoDe(r2.abiertos, descartados(r2.estados)),
    },
    {
      texto: `Unas ${num(TOPE / (a.media * LECTURA_US), 0)} veces menos disco. Ese es el patrón: un filtro va delante de algo caro, y su quizá se confirma siempre con la fuente real.`,
      filas: [
        { nombre: "sin filtros", valor: TOPE, rotulo: `${num(TOPE)} µs` },
        {
          nombre: "con filtros",
          valor: a.media * LECTURA_US,
          rotulo: `${num(a.media * LECTURA_US, 0)} µs`,
          foco: true,
        },
      ],
      titulo: "Tiempo de disco por consulta de una clave ausente",
      codigo: lineas(CON_FILTRO),
    },
  ];
}

export function guionRompe(): PasoBloom[] {
  const t = medirTasa();
  const tres = t.find((p) => p.n === 3000)!;
  const mil = t.find((p) => p.n === 1000)!;
  const rechazos = medirRechazos();
  const casi = medirSiExisten(0.95);
  const nada = medirSiExisten(0);
  const adv = medirAdversario();
  return [
    {
      texto:
        "Primero: no saber cuántas claves vendrán. La tasa crece sin aviso, y reconstruir con un m mayor pide tener las claves en otro sitio.",
      tarjetas: [
        {
          titulo: "Lo previsto",
          filas: [
            ["claves", "1.000"],
            ["error medido", pct(mil.medida)],
          ],
        },
        {
          titulo: "El triple",
          mal: true,
          filas: [
            ["claves", "3.000"],
            ["error medido", pct(tres.medida)],
          ],
        },
      ],
    },
    {
      texto: `Segundo: tratar el quizá como un sí. Un registro decide «este correo ya existe» solo con el filtro. Con ${num(rechazos.nuevos)} personas nuevas de verdad, ${num(rechazos.rechazados)} son rechazadas sin motivo.`,
      tarjetas: [
        {
          titulo: "Personas nuevas",
          filas: [["llegan", num(rechazos.nuevos)]],
        },
        {
          titulo: "Rechazadas",
          mal: true,
          filas: [["sin motivo", num(rechazos.rechazados)]],
        },
      ],
      predice: {
        enunciado: "¿cómo se arregla?",
        respuesta: "confirmar",
        opciones: [
          { valor: "confirmar", etiqueta: "Ante quizá, mirar la base real" },
          { valor: "mayor", etiqueta: "Un filtro más grande basta" },
        ],
        pista: "Un filtro mayor baja la tasa, pero nunca la deja en cero.",
      },
    },
    {
      texto: `Tercero: un filtro que casi no filtra. Si el 95 % de las consultas piden claves que existen, se abren ${num(casi.con, 1)} archivos contra ${num(casi.sin, 1)} sin filtro. Si ninguna existe, ${num(nada.con, 2)} contra ${num(nada.sin, 1)}. El ahorro depende de cuántas ausentes haya.`,
      filas: [
        {
          nombre: "95 % existen, sin filtro",
          valor: casi.sin,
          rotulo: num(casi.sin, 1),
        },
        {
          nombre: "95 % existen, con filtro",
          valor: casi.con,
          rotulo: num(casi.con, 1),
        },
        {
          nombre: "ninguna existe, sin filtro",
          valor: nada.sin,
          rotulo: num(nada.sin, 1),
        },
        {
          nombre: "ninguna existe, con filtro",
          valor: nada.con,
          rotulo: num(nada.con, 2),
          foco: true,
        },
      ],
      titulo: "Archivos abiertos por consulta",
    },
    {
      texto: `Cuarto: un adversario. Quien conoce las funciones prueba palabras hasta dar con las que pasan: tras ${num(adv.intentos)} intentos salieron ${adv.forjadas} que siempre dan quizá. Con una semilla secreta en las funciones, solo el ${pct(adv.pasanSecreto)} sigue pasando.`,
      tarjetas: [
        {
          titulo: "Funciones conocidas",
          mal: true,
          filas: [["pasan", pct(adv.pasanConocido, 0)]],
        },
        {
          titulo: "Semilla secreta",
          activa: true,
          filas: [["pasan", pct(adv.pasanSecreto)]],
        },
      ],
    },
  ];
}

export function guionUsos(): PasoBloom[] {
  return [
    {
      texto:
        "En todos los casos la forma es la misma: una pregunta barata que evita una acción cara, sabiendo que a veces hará la acción cara sin necesidad.",
      tarjetas: [
        {
          titulo: "Motores LSM",
          activa: true,
          filas: [
            ["quién", "RocksDB, Cassandra"],
            ["evita", "abrir un archivo"],
          ],
        },
        {
          titulo: "Cachés",
          filas: [
            ["para", "objetos pedidos una vez"],
            ["evita", "guardarlos"],
          ],
        },
        {
          titulo: "Listas grandes",
          filas: [
            ["quién", "Chrome, Bitcoin"],
            ["evita", "consultar o descargar todo"],
          ],
        },
      ],
    },
  ];
}

export function guionLlevar(): PasoBloom[] {
  const c = ejemploLleno();
  const juan = c.f.mirarTodo("juan");
  const ana = c.f.mirarTodo("ana");
  return [
    {
      texto:
        "Un filtro de Bloom es un array de bits donde cada clave enciende k posiciones.",
      foto: fotoDe(c),
      codigo: lineas(ANADIR),
      datos: [dentroDe(c)],
    },
    {
      texto: "«Hay un 0» es una certeza.",
      foto: fotoDe(c, {
        palabra: "juan",
        flechas: juan.map((v) => flecha(v)),
        veredicto: VEREDICTOS.no,
      }),
      codigo: lineas(CONSULTAR, 4),
    },
    {
      texto: "«Todos a 1» es una sospecha.",
      foto: fotoDe(c, {
        palabra: "ana",
        flechas: ana.map((v) => flecha(v)),
        veredicto: VEREDICTOS.quiza,
      }),
      codigo: lineas(CONSULTAR, 5),
    },
    {
      texto:
        "No se puede borrar, no se puede agrandar y no recuerda qué guardó. A cambio ocupa unos 10 bits por clave, sea cual sea el tamaño de la clave.",
      foto: fotoDe(c, { dentro: [] }),
      codigo: lineas(ANADIR),
      datos: [
        { nombre: "por clave", valor: "10 bits", activa: true },
        { nombre: "error", valor: `≈ ${pct(tasaFormula(10, 1, 7), 1)}` },
      ],
    },
  ];
}
