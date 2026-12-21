import {
  Adivinanza,
  CODIGO_PRIMERA,
  buscar,
  casillasDe,
  codigoBuscar,
  medio,
  pasosBusqueda,
  primera,
  saltosEnLista,
  type LineaCodigo,
  type PasoCinta,
  type Reglas,
  type Tono,
} from "./busqueda-en-orden";
import { mil, type Pregunta } from "./busqueda-tipos";

export const LARGO = [4, 9, 12, 17, 23, 28, 31, 36, 42, 47, 53, 58, 64, 71, 79];
export const CORTO = [3, 8, 15, 22, 31, 40, 57];

const CODIGO_JUEGO: readonly LineaCodigo[] = [
  { texto: "mientras quede más de una:" },
  { texto: "    k ← la que tú elijas", fases: ["inicio"] },
  { texto: "    si es mayor: apagar hasta k", fases: ["sube"] },
  { texto: "    si es menor: apagar desde k", fases: ["baja"] },
  { texto: "la que queda es el número", fases: ["fin"] },
];

export function pasoJuego(
  j: Adivinanza,
  ultima?: { k: number; respuesta: "mayor" | "menor" },
): PasoCinta {
  const vivas = j.hi - j.lo;
  const predice: Pregunta = {
    enunciado: ultima
      ? `«¿Es ${j.valores[ultima.k]}?» «No, el mío es ${ultima.respuesta}.» Llevas ${j.preguntas} ${j.preguntas === 1 ? "pregunta" : "preguntas"} y quedan ${vivas} casillas. ¿Dónde preguntas ahora?`
      : `El array pensó uno de sus ${j.valores.length} números. Toca una casilla para preguntar si es ese: te dirá si el suyo es mayor o menor. ¿Dónde preguntas primero?`,
    respuesta: "fin",
    pista: "",
  };
  return {
    fase: "inicio",
    casillas: casillasDe(j.valores),
    lo: j.lo,
    hi: j.hi,
    vueltas: j.preguntas,
    codigo: CODIGO_JUEGO,
    texto: "",
    predice,
  };
}

export function guionAdivinaFin(tuyas: number, valor: number): PasoCinta[] {
  const j = new Adivinanza(LARGO);
  const base = { casillas: casillasDe(LARGO), codigo: CODIGO_JUEGO };
  const pasos: PasoCinta[] = [
    {
      ...base,
      fase: "fin",
      lo: 0,
      hi: LARGO.length,
      vueltas: 0,
      texto: `Era ${valor}, y necesitaste ${tuyas} ${tuyas === 1 ? "pregunta" : "preguntas"}. Una confesión: el array no había elegido. En cada pregunta respondió lo que dejara más casillas encendidas: la peor suerte posible.`,
    },
  ];
  while (j.fin === undefined) {
    const k = medio(j.lo, j.hi);
    const antes = j.hi - j.lo;
    const respuesta = j.preguntar(k);
    const apagadas = antes - (j.hi - j.lo);
    pasos.push({
      ...base,
      fase:
        respuesta === "mayor" ? "sube" : respuesta === "menor" ? "baja" : "fin",
      lo: j.lo,
      hi: j.hi,
      mid: k,
      vueltas: j.preguntas,
      tonos: { [k]: respuesta === "este" ? "hallado" : "foco" },
      texto:
        respuesta === "este"
          ? `Solo queda ${LARGO[k]}. Preguntando siempre en la mitad exacta bastan ${j.preguntas} preguntas, aun con la peor suerte; tú usaste ${tuyas}. Esta forma de buscar se llama búsqueda binaria.`
          : `Pregunto en la mitad exacta de lo vivo: ¿es ${LARGO[k]}? «No, el mío es ${respuesta}». Se apagan ${apagadas} casillas de golpe, sin mirarlas.`,
    });
  }
  return pasos;
}

export function guionInvariante(): PasoCinta[] {
  return pasosBusqueda(
    LARGO,
    53,
    {},
    {
      predecir: [1, 2],
      apertura:
        "Ahora con código. lo señala la primera casilla viva. hi señala la casilla justo después de la última viva, y ella no cuenta. A eso se le escribe [lo, hi). Buscas 53.",
    },
  );
}

function conPruebas(pasos: readonly PasoCinta[]): PasoCinta[] {
  const hechas = new Set<"inicio" | "conserva" | "fin">(["inicio"]);
  return pasos.map((p) => {
    if (p.fase === "sube" || p.fase === "baja") hechas.add("conserva");
    if (p.fase === "igual" || p.fase === "nada") hechas.add("fin");
    return { ...p, pruebas: [...hechas] };
  });
}

export function guionPrueba(): PasoCinta[] {
  return [
    ...conPruebas(
      pasosBusqueda(
        CORTO,
        31,
        {},
        {
          apertura:
            "Una prueba, no un ejemplo. Primera comprobación: al empezar, si 31 está, está entre lo y hi, porque entre ellos está todo el array.",
        },
      ),
    ),
    ...conPruebas(
      pasosBusqueda(
        CORTO,
        33,
        {},
        {
          compacto: true,
          apertura:
            "Ahora un valor que no está: 33. Mira cada apagón: solo se apagan valores que no pueden ser 33, porque el array está ordenado. Por eso la regla se conserva. Y el bucle acaba porque mid queda fuera en cada vuelta: lo vivo siempre se acorta.",
          predecir: [1],
          final: {
            enunciado: "lo y hi se juntaron en 5. ¿Qué responde la búsqueda?",
            respuesta: "nada",
            opciones: [
              { valor: "nada", etiqueta: "Que 33 no está" },
              { valor: 5, etiqueta: "La posición 5" },
              { valor: 4, etiqueta: "La posición 4" },
            ],
            pista: "Si está, está entre lo y hi. ¿Queda algo entre ellos?",
          },
        },
      ),
    ),
  ];
}

const FINALES = [
  { valor: "no-esta", etiqueta: "Dice que no está" },
  { valor: "gira", etiqueta: "No termina nunca" },
  { valor: "fuera", etiqueta: "Se sale del array" },
];

const comoAcaba = (respuesta: string, pista: string): Pregunta => ({
  enunciado: "¿Cómo acaba esta búsqueda?",
  respuesta,
  opciones: FINALES,
  pista,
});

export function pasosBordes(reglas: Reglas, x: number): PasoCinta[] {
  return pasosBusqueda(CORTO, x, reglas, {
    apertura: `Corre tu versión buscando ${x}. Avanza y mira si la regla aguanta.`,
  });
}

export function guionBordes(): PasoCinta[] {
  const fin: PasoCinta = {
    ...pasosBordes({}, 33)[0]!,
    fase: "inicio",
    texto:
      "Ahora tú. Enciende los interruptores, cambia el valor buscado y mira qué versión termina y acierta. Solo una combinación acierta siempre con este intervalo.",
  };
  return [
    ...pasosBusqueda(
      CORTO,
      33,
      { loEnMid: true },
      {
        compacto: true,
        apertura:
          "Tres líneas deciden si esto funciona. Primer error: escribir lo ← mid, porque «mid es el nuevo inicio». Buscas 33.",
        final: comoAcaba(
          "gira",
          "Con lo = 4 y hi = 5, mid es 4. ¿Cambia algo lo ← mid?",
        ),
      },
    ),
    ...pasosBusqueda(
      CORTO,
      60,
      { conIgual: true },
      {
        compacto: true,
        apertura:
          "Segundo error: mientras lo ≤ hi. Parece más seguro, pero hi no cuenta como candidato, así que el bucle da una vuelta de más. Buscas 60, mayor que todos.",
        final: comoAcaba(
          "fuera",
          "Con lo = hi = 7, ¿a qué casilla apunta mid?",
        ),
      },
    ),
    ...pasosBusqueda(
      CORTO,
      31,
      { hiMenos1: true },
      {
        callar: true,
        compacto: true,
        apertura:
          "Tercer error: hi ← mid − 1. hi ya deja fuera su casilla, así que restar 1 se come un candidato vivo. Buscas 31, que sí está.",
        final: comoAcaba(
          "no-esta",
          "El bucle sí termina: lo y hi se encuentran. Pero 31 quedó apagado.",
        ),
      },
    ),
    fin,
  ];
}

function pasosPrimera(valores: readonly number[], x: number, apertura: string) {
  const casillas = casillasDe(valores);
  const t = primera((i) => valores[i], valores.length, x);
  const base = { casillas, x, codigo: CODIGO_PRIMERA };
  const rotulos = (lo: number, hi: number) => {
    const r: Record<number, string> = {};
    for (let i = 0; i < lo; i++) r[i] = `< ${x}`;
    for (let i = hi; i < valores.length; i++) r[i] = `≥ ${x}`;
    return r;
  };
  const pasos: PasoCinta[] = [
    {
      ...base,
      fase: "inicio",
      lo: 0,
      hi: valores.length,
      vueltas: 0,
      texto: apertura,
    },
  ];
  t.vueltas.forEach((v, k) => {
    pasos.push({
      ...base,
      fase: "mid",
      lo: v.lo,
      hi: v.hi,
      mid: v.mid,
      vueltas: k + 1,
      rotulos: rotulos(v.lo, v.hi),
      texto: `a[${v.mid}] vale ${v.valor}.`,
    });
    const sube = v.desenlace === "sube";
    pasos.push({
      ...base,
      fase: sube ? "sube" : "baja",
      lo: v.nuevoLo,
      hi: v.nuevoHi,
      mid: v.mid,
      vueltas: k + 1,
      rotulos: rotulos(v.nuevoLo, v.nuevoHi),
      texto: sube
        ? `${v.valor} es menor que ${x}: la primera posición va después. lo ← ${v.nuevoLo}.`
        : `${v.valor} no es menor que ${x}: esta posición puede ser la primera, pero quizá haya otra antes. hi ← ${v.nuevoHi}, y sigue.`,
    });
  });
  return { pasos, indice: t.indice!, rotulos: rotulos(t.indice!, t.indice!) };
}

export function guionPrimera(): PasoCinta[] {
  const a = [1, 3, 3, 3, 5];
  const casillas = casillasDe(a);
  const tres = pasosPrimera(
    a,
    3,
    "¿Y si lo que quieres es la primera posición con un valor mayor o igual que 3? Se llama cota inferior. El truco: no parar al encontrar. Antes de lo todo es menor; desde hi todo es mayor o igual.",
  );
  const pedido = tres.pasos.at(-1)!;
  const dos = primera((i) => a[i], a.length, 2).indice!;
  const cuatro = primera((i) => a[i], a.length, 4).indice!;
  const final: Omit<PasoCinta, "texto" | "fase" | "x" | "lo" | "hi"> = {
    casillas,
    vueltas: pedido.vueltas,
    codigo: CODIGO_PRIMERA,
  };
  return [
    ...pasosBusqueda(
      a,
      3,
      {},
      {
        compacto: true,
        apertura:
          "En este array el 3 aparece tres veces: en las posiciones 1, 2 y 3. Mira cuál devuelve la búsqueda de siempre.",
      },
    ),
    ...tres.pasos,
    {
      ...pedido,
      fase: "fin",
      mid: undefined,
      rotulos: tres.rotulos,
      tonos: { [tres.indice]: "hallado" },
      predice: {
        enunciado: "lo y hi van a juntarse. ¿En qué posición? Tócala.",
        respuesta: tres.indice,
        pista: "Antes de lo todo es menor que 3; desde hi, mayor o igual.",
      },
      texto: `lo = hi = ${tres.indice}: ya no queda duda. Antes todo es menor que 3, y desde ahí mayor o igual. Es la misma función con una línea menos.`,
    },
    {
      ...final,
      fase: "fin",
      x: 3,
      lo: tres.indice,
      hi: tres.indice,
      tonos: { [tres.indice]: "hallado" },
      texto: `Primer uso, saber si está: a[${tres.indice}] = 3, así que 3 está.`,
    },
    {
      ...final,
      fase: "fin",
      x: 2,
      lo: dos,
      hi: dos,
      tonos: { [dos]: "marcada" },
      texto: `Segundo uso, saber dónde insertar: primera(2) da ${dos} y a[${dos}] no es 2. No está, y ${dos} es justo donde va sin romper el orden.`,
    },
    {
      ...final,
      fase: "fin",
      x: 4,
      lo: cuatro,
      hi: cuatro,
      tonos: { 1: "marcada", 2: "marcada", 3: "marcada" },
      texto: `Tercer uso, contar: primera(4) da ${cuatro}. Resta primera(3): ${cuatro} − ${tres.indice} = ${cuatro - tres.indice} copias del 3, sin mirarlas una a una.`,
    },
  ];
}

export function guionRequisito(): PasoCinta[] {
  const d = [9, 2, 7, 4, 1];
  const ordenado = [...d].sort((p, q) => p - q);
  const ok = pasosBusqueda(
    d,
    2,
    {},
    {
      compacto: true,
      apertura:
        "El mismo código sobre un array desordenado. Nada lo impide: la función no mira si está ordenado, solo asume que lo está. Buscas 2.",
    },
  );
  ok[ok.length - 1] = {
    ...ok.at(-1)!,
    texto:
      "Encontrado, y por suerte: mirar 7 mandó a la izquierda, y ahí estaba el 2.",
  };
  return [
    ...ok,
    ...pasosBusqueda(
      d,
      1,
      {},
      {
        callar: true,
        compacto: true,
        apertura:
          "Ahora buscas 1. Está a la vista, en la última casilla. Sigue qué decide la función.",
        final: {
          enunciado: "Se acabaron las casillas vivas. ¿Qué responde?",
          respuesta: "no-esta",
          opciones: [
            { valor: "esta", etiqueta: "Que está en la posición 4" },
            { valor: "no-esta", etiqueta: "Que no está" },
            { valor: "error", etiqueta: "Da un error" },
          ],
          pista: "Al ver 7 se apagó toda la derecha, y el 1 estaba ahí.",
        },
      },
    ),
    ...pasosBusqueda(
      ordenado,
      1,
      {},
      {
        compacto: true,
        apertura:
          "Los mismos valores, ahora ordenados. Sin cambiar una línea del código, encuentra el 1.",
      },
    ),
    {
      ...pasosBusqueda(ordenado, 1).at(-1)!,
      texto:
        "No hay ningún error, ni aviso. El orden no es una mejora de velocidad: es parte de lo que la función exige para ser correcta.",
    },
  ];
}

const CODIGO_LISTA: readonly LineaCodigo[] = [
  { texto: "función ir(lo, mid):" },
  { texto: "    nodo ← nodo de lo" },
  { texto: "    para cada salto de lo a mid:", fases: ["mid"] },
  { texto: "        nodo ← nodo.siguiente", fases: ["mid"] },
  { texto: "    devolver nodo.valor", fases: ["sube", "baja", "igual"] },
];

export function guionLista(): PasoCinta[] {
  const x = 53;
  const t = buscar((i) => LARGO[i], LARGO.length, x);
  const casillas = casillasDe(LARGO);
  const base = { casillas, x, codigo: CODIGO_LISTA };
  const pasos: PasoCinta[] = [
    {
      ...base,
      fase: "inicio",
      lo: 0,
      hi: LARGO.length,
      vueltas: 0,
      saltos: 0,
      texto:
        "En un array, ir a mid es una cuenta: un paso. Una lista enlazada guarda cada valor con una nota de dónde está el siguiente, así que solo se llega caminando.",
    },
  ];
  let saltos = 0;
  t.vueltas.forEach((v, k) => {
    const camino: Record<number, Tono> = {};
    for (let i = v.lo; i < v.mid; i++) camino[i] = "marcada";
    camino[v.mid] = "foco";
    const dados = v.mid - v.lo;
    saltos += dados;
    pasos.push({
      ...base,
      fase: "mid",
      lo: v.lo,
      hi: v.hi,
      mid: v.mid,
      vueltas: k + 1,
      saltos,
      tonos: camino,
      texto: `De lo a mid son ${dados} ${dados === 1 ? "salto" : "saltos"}, uno por casilla. Una sola pregunta, y ya llevas ${saltos}.`,
    });
    if (v.desenlace !== "igual")
      pasos.push({
        ...base,
        fase: v.desenlace === "sube" ? "sube" : "baja",
        lo: v.nuevoLo,
        hi: v.nuevoHi,
        vueltas: k + 1,
        saltos,
        texto: "La mitad se apaga igual. Lo que no se ahorró fue el camino.",
      });
  });
  const millon = 1_000_000;
  pasos.push({
    ...pasos.at(-1)!,
    tonos: {},
    fase: "igual",
    texto: `Las preguntas siguen siendo pocas, pero caminar hasta cada mitad suma casi n. Medido con un millón de valores: ${mil(saltosEnLista(millon))} saltos para 20 preguntas. Se pierde toda la ventaja.`,
  });
  return pasos;
}

export function guionRoto(): PasoCinta[] {
  const a = [4, 9, 12, 17, 23, 28, 31];
  const conFinal = [...a, 5];
  return [
    {
      fase: "inicio",
      casillas: casillasDe(a),
      vueltas: 0,
      x: 5,
      codigo: codigoRoto(),
      texto:
        "Dos líneas que parecen inofensivas: agregar(a, 5) pone el 5 al final, y luego buscar(a, 5). Agregar al final solo es seguro si el valor es el mayor de todos.",
    },
    ...pasosBusqueda(
      conFinal,
      5,
      {},
      {
        callar: true,
        compacto: true,
        apertura:
          "El 5 entró al final, detrás del 31. El array ya no cumple que cada valor sea menor o igual que el siguiente. Nadie avisó.",
        final: {
          enunciado: "buscar(a, 5) acaba de terminar. ¿Qué responde?",
          respuesta: "no-esta",
          opciones: [
            { valor: "esta", etiqueta: "Que está al final" },
            { valor: "no-esta", etiqueta: "Que no está" },
          ],
          pista: "Cada vez que ve un valor mayor que 5, apaga la derecha.",
        },
      },
    ).map((p) => ({ ...p, codigo: codigoRoto() })),
  ];
}

function codigoRoto(): LineaCodigo[] {
  return [
    { texto: "agregar(a, 5)        # al final", fases: ["inicio"] },
    { texto: "buscar(a, 5)         # búsqueda binaria" },
    ...codigoBuscar().slice(3),
  ];
}
