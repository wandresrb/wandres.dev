import { opciones } from "./crecimiento-tipos";
import { COSTOS, MAQUINA, Maquina, SERVIDOR, type Acceso } from "./numa";
import { fotoDe, type PasoN } from "./numa-foto";
import { PENSAR, contador, medirCarga, medirLecturas } from "./numa-medidas";
import { conCodigo, lineas, num } from "./persistente-foto";

export const dato = (nombre: string, valor: string, activa = false) => ({
  nombre,
  valor,
  activa,
});
export const uno = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 1 });
export const ns = (ciclos: number) => `${uno(ciclos * COSTOS.ns)} ns`;
export const total = (a: Acceso) => a.costo + a.espera;

export const SUPUESTOS = `Costos supuestos del modelo, en ciclos: caché ${COSTOS.cache}, caché vecina ${COSTOS.vecino}, memoria ${COSTOS.memoria}, cruzar el enlace ${COSTOS.enlace} más.`;

const PIE =
  "Operaciones por microsegundo (µs) según los núcleos, medidas en el simulador. Los costos son supuestos del modelo.";

const CONTAR = [
  "cuenta ← 0",
  "para cada hilo:",
  "    repetir:",
  "        trabajar()",
  "        suma_atomica(cuenta)",
];

const CUATRO = [1, 2, 4, 8] as const;

function fotoCarrera(n: number) {
  const c = medirCarga({
    nucleos: n,
    reparto: "compartido",
    lecturas: 0,
    pensar: PENSAR,
  });
  return fotoDe(c.maquina, {
    activos: Array.from({ length: n }, (_, k) => k),
    uso: c.uso,
    paginas: [],
  });
}

export const guionProblema = () => conCodigo(pasosProblema(), CONTAR);

function pasosProblema(): PasoN[] {
  const v = CUATRO.map((n) => contador(n));
  const fila = (hasta: number) =>
    CUATRO.map((n, k) =>
      dato(`con ${n}`, k < hasta ? uno(v[k]!) : "?", k === hasta - 1),
    );
  const grande = [8, 16, 128].map((n) => contador(n, SERVIDOR));
  const paso = (texto: string, n: number, hasta: number): PasoN => ({
    texto,
    foto: fotoCarrera(n),
    datos: fila(hasta),
    pie: PIE,
  });
  return [
    paso(
      `Este servidor tiene dos procesadores, cada uno en su zócalo: el enchufe de la placa donde va montado. Cada procesador trae cuatro núcleos, y un núcleo ejecuta un hilo por su cuenta. El programa solo cuenta. Con un núcleo hace ${uno(v[0]!)} operaciones por µs.`,
      1,
      1,
    ),
    {
      ...paso(
        `Con dos núcleos hace ${uno(v[1]!)}. La suma es atómica, entera e indivisible, así que ningún incremento se pierde. Y no hay candado: ningún hilo le pide permiso a otro.`,
        2,
        2,
      ),
      codigo: lineas(CONTAR, 4),
    },
    paso(`Con cuatro, ${uno(v[2]!)}. Sigue subiendo.`, 4, 3),
    {
      ...paso(
        "Ahora enciendes los ocho. Es el mismo programa, sin un cambio.",
        4,
        3,
      ),
      predice: {
        enunciado: "¿qué hace el programa con ocho núcleos?",
        respuesta: "menos",
        opciones: [
          { valor: "doble", etiqueta: "Casi el doble que con cuatro" },
          { valor: "igual", etiqueta: "Lo mismo que con cuatro" },
          { valor: "menos", etiqueta: "Menos que con cuatro" },
        ],
        pista:
          "Los núcleos nuevos están en el otro zócalo, y solo hay un contador.",
      },
    },
    paso(
      `${uno(v[3]!)}. Pagaste por el doble de núcleos y el programa va más lento. El código no cambió, y no hay ningún candado al que culpar.`,
      8,
      4,
    ),
    {
      texto: `En un servidor grande, con 64 núcleos por procesador, las mismas reglas dan ${uno(grande[0]!)} con 8 hilos, ${uno(grande[1]!)} con 16 y ${uno(grande[2]!)} con 128. Lo que falló es una suposición: que toda la memoria está igual de lejos.`,
      foto: fotoCarrera(8),
      datos: [
        dato("8 hilos", uno(grande[0]!)),
        dato("16 hilos", uno(grande[1]!)),
        dato("128 hilos", uno(grande[2]!), true),
      ],
      pie: "Servidor de 64 + 64 núcleos, en el mismo simulador.",
    },
    {
      texto:
        "Hasta ahora contaste pasos como si cada lectura costara lo mismo, salvo por la caché. Falta una pregunta: ¿quién lee, y desde dónde?",
      foto: fotoCarrera(8),
      datos: fila(4),
      pie: PIE,
    },
  ];
}

const LEER = [
  "función leer(núcleo, dir):",
  "    en su caché: 4 ciclos",
  "    en su zócalo: 200 ciclos",
  "    tras el enlace: 350 ciclos",
];

export const guionNuma = () => conCodigo(pasosNuma(), LEER);

function pasosNuma(): PasoN[] {
  const m = new Maquina(MAQUINA);
  m.colocar(0, 0);
  const D = 0;
  const E = 64;
  const F = 128;
  const nombres = (id: number) => (id === 0 ? "d e" : "f");
  let suma = 0;
  const cuenta = (ultimo: string, a?: Acceso) => {
    if (a) suma += total(a);
    return [
      dato("acceso", ultimo, Boolean(a)),
      dato("ciclos", a ? num(total(a)) : "·", Boolean(a)),
      dato("en total", num(suma)),
    ];
  };
  const foto = (a?: Acceso) =>
    fotoDe(m, { acceso: a, paginaFoco: [0], rotuloPagina: nombres });
  const pasos: PasoN[] = [];
  pasos.push({
    texto:
      "Mira el plano. Cada procesador tiene su propia memoria conectada directamente, y un enlace une los dos zócalos. Los datos d y e viven en la memoria del zócalo 0. Vamos a contar en ciclos: un ciclo es un tic del reloj del procesador.",
    foto: foto(),
    datos: cuenta("ninguno"),
  });
  let a = m.leer(1, D);
  pasos.push({
    texto: `El núcleo 1 lee d. No está en su caché, así que la línea sale de la memoria de su zócalo: ${num(a.costo)} ciclos.`,
    foto: foto(a),
    datos: cuenta("1 lee d", a),
    codigo: lineas(LEER, 2),
  });
  a = m.leer(1, D);
  pasos.push({
    texto: `Lee d otra vez: ya tiene la copia en su caché, la memoria pequeña y rápida de cada núcleo. ${num(a.costo)} ciclos.`,
    foto: foto(a),
    datos: cuenta("1 lee d", a),
    codigo: lineas(LEER, 1),
  });
  pasos.push({
    texto: "Ahora lee alguien del otro lado.",
    foto: foto(),
    datos: cuenta("ninguno"),
    predice: {
      enunciado: "el núcleo 5, en el zócalo 1, lee e. ¿Cuántos ciclos cuesta?",
      respuesta: 350,
      opciones: opciones([4, 200, 350]),
      pista: "e no está en su caché, y la memoria que lo guarda no es la suya.",
    },
  });
  a = m.leer(5, E);
  pasos.push({
    texto: `${num(a.costo)} ciclos. La línea viaja por el enlace: es la misma lectura, de un dato igual de grande, ${num(a.costo / COSTOS.memoria)} veces más cara. Solo cambió quién lee.`,
    foto: foto(a),
    datos: cuenta("5 lee e", a),
    codigo: lineas(LEER, 3),
  });
  m.colocar(1, 1);
  a = m.leer(6, 4096 + F);
  pasos.push({
    texto:
      "El núcleo 6 lee f, que vive en su propia memoria, y paga lo mismo que el núcleo 1 pagó por d: para él, nada que cruzar. Cada dato está cerca de unos núcleos y lejos de otros.",
    foto: fotoDe(m, { acceso: a, rotuloPagina: nombres }),
    datos: cuenta("6 lee f", a),
    codigo: lineas(LEER, 2),
  });
  pasos.push({
    texto:
      "A cada grupo de núcleos con su memoria se le llama nodo NUMA, de non-uniform memory access: acceso no uniforme a memoria. Aquí zócalo y nodo son lo mismo. Estas cifras son supuestos de este modelo, a 2,5 GHz: en una máquina real, lo remoto cuesta del orden de 1,5 a 2 veces lo local.",
    tabla: {
      columnas: ["Dónde está la línea", "Ciclos", "Tiempo"],
      filas: [
        ["en mi caché", String(COSTOS.cache), ns(COSTOS.cache)],
        ["en la caché de un vecino", String(COSTOS.vecino), ns(COSTOS.vecino)],
        ["en mi memoria", String(COSTOS.memoria), ns(COSTOS.memoria)],
        [
          "en la memoria del otro zócalo",
          String(COSTOS.memoria + COSTOS.enlace),
          ns(COSTOS.memoria + COSTOS.enlace),
        ],
      ],
    },
    datos: cuenta("ninguno"),
  });
  return pasos;
}

const RECORRER = [
  "para cada hilo:",
  "    repetir:",
  "        leer(tabla[azar])",
];

export const guionLejos = () => conCodigo(pasosLejos(), RECORRER);

function fotoTabla(o: {
  reparto: boolean;
  activos?: readonly number[];
  uso?: number;
  acceso?: boolean;
}) {
  const m = new Maquina(MAQUINA);
  for (let p = 0; p < 8; p++) m.colocar(p, o.reparto ? p % 2 : 0);
  const accesos = o.acceso
    ? (o.activos ?? []).map((n) =>
        m.leer(n, 4096 * (o.reparto ? (n < 4 ? 2 : 3) : 3) + n * 64),
      )
    : undefined;
  return fotoDe(m, {
    activos: o.activos,
    acceso: accesos,
    uso: o.uso,
    paginas: [0, 1, 2, 3, 4, 5, 6, 7],
  });
}

function pasosLejos(): PasoN[] {
  const dos = medirLecturas({
    hilos: 1,
    config: MAQUINA,
    reparto: false,
    lecturas: 30,
  });
  const lleno = medirLecturas({
    hilos: 64,
    config: SERVIDOR,
    reparto: false,
    lecturas: 30,
  });
  const repartido = medirLecturas({
    hilos: 64,
    config: SERVIDOR,
    reparto: true,
    lecturas: 30,
  });
  const lados = (a: number, b: number, media?: number) => [
    dato("zócalo 0", `${uno(a)} ns`),
    dato("zócalo 1", `${uno(b)} ns`, true),
    ...(media === undefined ? [] : [dato("media", `${uno(media)} ns`)]),
  ];
  const media = (dos.ns[0] + dos.ns[1]) / 2;
  const pie = "Tiempo medio por lectura, medido en el simulador.";
  return [
    {
      texto: `Una tabla de un millón de entradas vive entera en el zócalo 0, porque un solo hilo la creó. Un hilo lee al azar de cada lado: ${uno(dos.ns[0])} ns uno y ${uno(dos.ns[1])} ns el otro, un 75 % más.`,
      foto: fotoTabla({ reparto: false, activos: [0, 4], acceso: true }),
      datos: lados(dos.ns[0], dos.ns[1]),
      pie,
    },
    {
      texto: "Dos hilos, cada uno a su velocidad.",
      foto: fotoTabla({ reparto: false, activos: [0, 4] }),
      datos: lados(dos.ns[0], dos.ns[1]),
      pie,
      predice: {
        enunciado:
          "si la mitad de las lecturas viene de cada lado, ¿cuál es la media?",
        respuesta: 110,
        opciones: opciones([80, 110, 140]),
        pista: "Súmalos y parte entre dos.",
      },
    },
    {
      texto: `La media, ${uno(media)} ns, no parece grave. Pero no hay un programa medio: hay dos corriendo a la vez, uno rápido y uno lento. Cuando los hilos tienen que esperarse, el lento manda.`,
      foto: fotoTabla({ reparto: false, activos: [0, 4] }),
      datos: lados(dos.ns[0], dos.ns[1], media),
      pie,
    },
    {
      texto: `Y eso era solo la distancia. El enlace lleva una línea cada vez. Con 64 hilos de cada lado, todos los del zócalo 1 lo usan a la vez y se forma una cola: la lectura remota sube a ${uno(lleno.ns[1])} ns.`,
      foto: fotoTabla({ reparto: false, uso: lleno.uso }),
      datos: [
        dato("zócalo 0", `${uno(lleno.ns[0])} ns`),
        dato("zócalo 1", `${uno(lleno.ns[1])} ns`, true),
        dato("cola", `${uno(lleno.esperaNs)} ns`, true),
      ],
      pie: "Servidor de 64 + 64 hilos. El plano dibuja cuatro de cada lado.",
      codigo: lineas(RECORRER, 2),
    },
    {
      texto: `Ahora reparte la tabla, mitad en cada zócalo, y que cada hilo trabaje con las claves de su lado. Todos leen a ${uno(repartido.ns[1])} ns y el enlace queda libre. Mismas operaciones, misma estructura, mismo O. La mejora viene solo de dónde vive cada dato.`,
      foto: fotoTabla({ reparto: true, uso: 0 }),
      datos: [
        dato("zócalo 0", `${uno(repartido.ns[0])} ns`),
        dato("zócalo 1", `${uno(repartido.ns[1])} ns`, true),
        dato("cruces", num(repartido.cruces)),
      ],
      pie: "Servidor de 64 + 64 hilos, en el mismo simulador.",
    },
  ];
}

const INICIALIZAR_MAL = [
  "datos ← reservar(n)",
  "para i de 0 a n: datos[i] ← 0",
  "lanzar hilos: cada uno con su trozo",
];

const INICIALIZAR_BIEN = [
  "datos ← reservar(n)",
  "lanzar hilos:",
  "    cada uno pone a 0 su trozo",
  "    y trabaja con él",
];

const TROZOS = 8;

export function guionToque(unHilo: boolean): PasoN[] {
  const codigo = unHilo ? INICIALIZAR_MAL : INICIALIZAR_BIEN;
  const linea = unHilo ? 1 : 2;
  const m = new Maquina(MAQUINA);
  const paginas = Array.from({ length: TROZOS }, (_, k) => k);
  const rotulo = (id: number) => String(id);
  const cuenta = (n: number) =>
    m.paginasColocadas().filter(([, z]) => z === n).length;
  const datos = () => [
    dato("sin colocar", String(TROZOS - m.paginasColocadas().length)),
    dato("zócalo 0", String(cuenta(0))),
    dato("zócalo 1", String(cuenta(1))),
  ];
  const foto = (acceso?: Acceso | readonly Acceso[], foco?: number[]) =>
    fotoDe(m, {
      acceso,
      paginas,
      paginaFoco: foco,
      rotuloPagina: rotulo,
    });
  const tocar = (pagina: number) =>
    m.escribir(unHilo ? 0 : pagina, pagina * MAQUINA.bytesPagina);
  const pasos: PasoN[] = [
    {
      texto:
        "La memoria se reparte por páginas, bloques de 4 KB. Reservar ocho páginas todavía no las pone en ningún sitio: solo aparta direcciones.",
      foto: foto(),
      datos: datos(),
      codigo: lineas(codigo, 0),
    },
  ];
  const a = tocar(0);
  pasos.push({
    texto:
      "La página aterriza cuando alguien la toca: se queda en el zócalo del hilo que la escribe primero, sin importar quién la reservó. Esa regla se llama primer toque (first touch).",
    foto: foto(a, [0]),
    datos: datos(),
    codigo: lineas(codigo, linea),
  });
  const b = [1, 2, 3, 4].map(tocar);
  pasos.push({
    texto: unHilo
      ? "Aquí un solo hilo, en el núcleo 0, pone todo a cero antes de lanzar a los demás. Van cinco páginas."
      : "Aquí cada hilo pone a cero su propia página. Van cinco páginas.",
    foto: foto(b, [1, 2, 3, 4]),
    datos: datos(),
    codigo: lineas(codigo, linea),
  });
  pasos.push({
    texto: "Falta la página 5, que es el trozo del hilo 5.",
    foto: foto(),
    datos: datos(),
    codigo: lineas(codigo, linea),
    predice: {
      enunciado: unHilo
        ? "el núcleo 0 la escribe primero. ¿En qué zócalo queda?"
        : "el hilo 5, en el zócalo 1, la escribe primero. ¿En qué zócalo queda?",
      respuesta: unHilo ? 0 : 1,
      opciones: [
        { valor: 0, etiqueta: "Zócalo 0" },
        { valor: 1, etiqueta: "Zócalo 1" },
      ],
      pista: "Queda donde está quien la escribe primero.",
    },
  });
  const c = [5, 6, 7].map(tocar);
  pasos.push({
    texto: unHilo
      ? "Toda la tabla acabó en el zócalo 0. Nadie la movió: un hilo solo hizo un bucle inocente."
      : "Cada página quedó junto a su hilo: cuatro en cada zócalo.",
    foto: foto(c, [5, 6, 7]),
    datos: datos(),
    codigo: lineas(codigo, linea),
  });
  const trabajo = m.leer(5, 5 * MAQUINA.bytesPagina + 64);
  pasos.push({
    texto: `Empiezan a trabajar. El hilo 5 lee su trozo: ${num(total(trabajo))} ciclos${unHilo ? ", cruzando el enlace en cada fallo de caché" : ", sin salir de su zócalo"}.`,
    foto: foto(trabajo, [5]),
    datos: [
      dato("hilo 5 lee", `${num(total(trabajo))} ciclos`, true),
      dato("sale de", `zócalo ${trabajo.zocaloMemoria ?? 0}`),
    ],
    codigo: lineas(codigo, unHilo ? 2 : 3),
  });
  const r = medirCarga({
    nucleos: 8,
    reparto: "separado",
    lecturas: 0,
    pensar: 100,
    tabla: unHilo ? "uno" : "cada",
  });
  const remotos = r.remotos / (r.remotos + r.locales || 1);
  pasos.push({
    texto: unHilo
      ? `Los dos programas son idénticos para la lógica y dan el mismo resultado. Pero este manda el ${uno(remotos * 100)} % de sus accesos a memoria por el enlace. Apaga el error y compara.`
      : `Mismo resultado, y solo el ${uno(remotos * 100)} % de los accesos a memoria cruza el enlace. Activa el error otra vez y compara.`,
    foto: fotoDe(m, {
      paginas,
      rotuloPagina: rotulo,
      uso: r.uso,
    }),
    datos: [
      dato("ops/µs", uno(r.opsPorUs), true),
      dato("remotos", `${uno(remotos * 100)} %`),
      dato("cruces", num(r.cruces)),
    ],
    codigo: lineas(codigo),
    pie: "Los ocho hilos, 40 000 ciclos. Es una corrida del simulador.",
    resumen: true,
  });
  return pasos;
}
