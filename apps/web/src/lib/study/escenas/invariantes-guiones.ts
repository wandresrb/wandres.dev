import {
  Carrito,
  comprobar,
  nombreOp,
  todoBien,
  type Crudo,
  type Fallos,
  type Fase,
  type Foto,
  type Operacion,
  type Pregunta,
  type Regla,
} from "./invariantes";
import {
  ModeloSimple,
  OPERACIONES,
  correr,
  reducir,
} from "./invariantes-prueba";

export type Panel = "apagado" | "sin-mirar" | "visto";

export interface Hecho {
  n: number;
  texto: string;
  foto: Foto;
  bien: boolean;
  fuera?: boolean;
  probando?: boolean;
}

export interface Medida {
  nombre: string;
  valor: string;
  alerta?: boolean;
  activa?: boolean;
}

export type Toca = "celda" | "historia" | "regla";

export interface PasoInv {
  texto: string;
  predice?: Pregunta | undefined;
  toca?: Toca | undefined;
  fase: Fase;
  foto: Foto;
  foco?: readonly number[] | undefined;
  op?: Operacion | undefined;
  panel: Panel;
  reglas: readonly Regla[];
  historia: readonly Hecho[];
  soloTotal: boolean;
  medidas: readonly Medida[];
  reduce?: boolean | undefined;
  afirma?: Regla["id"] | undefined;
  fallos: Fallos;
}

export type CapituloCarrito =
  | "problema"
  | "ahorra"
  | "redundante"
  | "comprobar"
  | "espejo"
  | "trampas"
  | "lejos"
  | "resumen";

interface Opciones {
  precios?: readonly number[];
  fallos?: Fallos;
  panel?: Panel;
  soloTotal?: boolean;
}

interface Corre {
  breve?: string;
  notas?: Partial<Record<Fase, string>>;
  enUno?: boolean;
  predice?: Pregunta;
  toca?: Toca;
  detalle?: boolean;
  sinRegla?: boolean;
  alComprobar?: string;
  prediceComprobar?: Pregunta;
}

export class Guion {
  c: Carrito;
  pasos: PasoInv[] = [];
  historia: Hecho[] = [];
  panel: Panel;
  soloTotal: boolean;
  medidas: Medida[] = [];
  reglas: readonly Regla[];

  constructor(o: Opciones = {}) {
    this.c = Carrito.desde(o.precios ?? [], o.fallos ?? {});
    this.panel = o.panel ?? "visto";
    this.soloTotal = o.soloTotal ?? false;
    this.reglas = comprobar(this.c.foto());
  }

  private base(foto: Foto) {
    return {
      foto,
      panel: this.panel,
      reglas: this.reglas,
      historia: [...this.historia],
      soloTotal: this.soloTotal,
      medidas: [...this.medidas],
      fallos: { ...this.c.fallos },
    };
  }

  decir(texto: string, extra: Partial<PasoInv> = {}) {
    this.pasos.push({
      ...this.base(this.c.foto()),
      texto,
      fase: "inicio",
      ...extra,
    });
  }

  medir(nombre: string, valor: string, extra: Partial<Medida> = {}) {
    const m = { nombre, valor, ...extra };
    const k = this.medidas.findIndex((x) => x.nombre === nombre);
    if (k >= 0) this.medidas[k] = m;
    else this.medidas.push(m);
  }

  private anotar(texto: string) {
    const foto = this.c.foto();
    this.historia = [
      ...this.historia,
      { n: this.historia.length + 1, texto, foto, bien: todoBien(foto) },
    ];
  }

  correr(o: Operacion, opciones: Corre = {}) {
    const crudos = this.c.ejecutar(o, opciones.detalle, opciones.sinRegla);
    const escribe = !["buscar", "leer", "sumar"].includes(o.op);
    if (opciones.enUno) this.reglas = comprobar(this.c.foto());
    const durante: Panel =
      this.panel === "apagado" || !escribe || opciones.enUno
        ? this.panel
        : "sin-mirar";
    const lista: readonly Crudo[] =
      opciones.breve === undefined
        ? crudos
        : [{ ...crudos.at(-1)!, texto: opciones.breve }];
    lista.forEach((crudo, k) => {
      const nota = opciones.notas?.[crudo.fase];
      this.pasos.push({
        ...this.base(crudo.foto),
        panel: durante,
        texto: nota ? `${crudo.texto} ${nota}` : crudo.texto,
        fase: crudo.fase,
        foco: crudo.foco,
        op: o,
        ...(k === 0 && opciones.predice
          ? { predice: opciones.predice, toca: opciones.toca }
          : {}),
      });
    });
    this.anotar(nombreOp(o));
    this.pasos.at(-1)!.historia = [...this.historia];
    if (!escribe || opciones.enUno || this.panel === "apagado") return crudos;
    this.reglas = comprobar(this.c.foto());
    const rotas = this.reglas.filter((r) => !r.cumple);
    this.pasos.push({
      ...this.base(this.c.foto()),
      texto:
        opciones.alComprobar ??
        (rotas.length
          ? `${nombreOp(o)} terminó, y comprobar dice que algo se rompió.`
          : `${nombreOp(o)} terminó. comprobar: todo se cumple.`),
      fase: "comprueba",
      op: o,
      afirma: rotas[0]?.id,
      ...(opciones.prediceComprobar
        ? { predice: opciones.prediceComprobar, toca: "regla" as const }
        : {}),
    });
    return crudos;
  }
}

function guionProblema() {
  const g = new Guion({
    fallos: { quitarSinRestar: true },
    panel: "apagado",
    soloTotal: true,
  });
  g.decir(
    "Un carrito guarda dos datos: la lista de precios y un número, total, para no sumar la lista cada vez que se muestra la pantalla.",
  );
  g.correr(
    { op: "agregar", precio: 8 },
    { breve: "Entra un 8: va a la lista y total sube a 8." },
  );
  g.correr(
    { op: "agregar", precio: 15 },
    { breve: "Entra un 15: total sube a 23." },
  );
  g.correr(
    { op: "agregar", precio: 22 },
    { breve: "Entra un 22: total sube a 45. Las dos barras miden lo mismo." },
  );
  g.correr(
    { op: "quitar", pos: 1 },
    {
      predice: {
        enunciado: "el cliente quita el 15. ¿Cuánto debe pagar ahora?",
        respuesta: 30,
        opciones: [
          { valor: 23, etiqueta: "23" },
          { valor: 30, etiqueta: "30" },
          { valor: 45, etiqueta: "45" },
        ],
        pista: "Suma lo que queda en la lista: 8 y 22.",
      },
    },
  );
  g.correr(
    { op: "leer" },
    {
      breve:
        "La pantalla lee total: 45. En la lista quedan 30. El cliente paga por algo que quitó, y el programa no dio ningún error.",
    },
  );
  g.panel = "visto";
  g.reglas = comprobar(g.c.foto());
  g.decir(
    "Había una regla que todos daban por hecha: total = suma de precios. Nadie la escribió, y quitar la rompió.",
  );
  g.decir(
    "Nadie escribió nada absurdo: dos datos dependen uno del otro, y una operación actualizó uno y olvidó el otro. Casi todos los fallos de una estructura de datos son esto.",
  );
  g.decir(
    "Una afirmación que debe ser cierta entre una operación y la siguiente, siempre, se llama invariante: algo que no varía. El carrito no es «una lista y un número»: es una lista y un número que coinciden.",
  );
  return g.pasos;
}

function guionAhorra() {
  const g = new Guion({ precios: [3, 8, 15, 22, 30] });
  g.decir(
    "Este carrito tiene otra regla: sus precios van siempre de menor a mayor. ¿Hay algo que valga 12? Primero, como si la regla no existiera.",
  );
  g.correr(
    { op: "buscar", precio: 12 },
    {
      sinRegla: true,
      breve: "Mira las cinco casillas, una por una: el 12 no está.",
    },
  );
  g.medir("buscar sin la regla", "5 miradas");
  const quince = g.c.items[2]!.id;
  g.correr(
    { op: "buscar", precio: 12 },
    {
      detalle: true,
      predice: {
        enunciado:
          "buscas 12 de izquierda a derecha. ¿En qué casilla ya puedes parar? Tócala.",
        respuesta: quince,
        pista:
          "Puedes parar en cuanto veas un precio mayor que 12: todo lo que sigue es aún mayor.",
      },
      toca: "celda",
    },
  );
  g.medir("buscar con la regla", "3 miradas", { activa: true });
  g.decir("Tres miradas en vez de cinco. La regla te dejó parar antes.");
  g.medidas = [];
  g.correr(
    { op: "sumar" },
    {
      breve:
        "Ahora, ¿cuánto debe el cliente? Sumando la lista: 5 pasos para llegar a 78.",
    },
  );
  g.medir("sumar la lista", "5 pasos");
  g.correr({ op: "leer" });
  g.medir("leer total", "1 paso", { activa: true });
  g.decir(
    "Con mil precios serían mil pasos contra uno: O(n) contra O(1). Alguien pagó por dejar los datos así, y cada lectura cobra ese pago. Un invariante guarda trabajo ya hecho.",
  );
  g.decir(
    "Si una operación rompe la regla, todas las que confían en ella dan resultados falsos, sin ningún error. Por eso quien mantiene el invariante no es una función: son todas las que escriben.",
  );
  return g.pasos;
}

function guionRedundante() {
  const g = new Guion({ precios: [8, 22] });
  const sitios = (n: number) =>
    g.medir("escriben en total", String(n), { activa: true });
  g.decir(
    "total se podría calcular: es la suma de la lista. Un dato así, que se podría calcular de otros, se llama redundante. Mira qué trabajo pide.",
  );
  g.correr(
    { op: "agregar", precio: 15 },
    {
      notas: {
        coloca:
          "Por un instante las barras no coinciden. No pasa nada: nadie mira hasta que la operación termine.",
      },
    },
  );
  sitios(1);
  g.correr({ op: "quitar", pos: 0 });
  sitios(2);
  g.correr({ op: "rebajar", pos: 2, cuanto: 10 });
  sitios(3);
  g.correr(
    { op: "vaciar" },
    {
      predice: {
        enunciado:
          "añades vaciar, que borra toda la lista. ¿Qué más debe hacer?",
        respuesta: "cero",
        opciones: [
          { valor: "cero", etiqueta: "Poner total en 0" },
          { valor: "nada", etiqueta: "Nada: ya no hay precios" },
        ],
        pista:
          "Después de vaciar, la suma es 0. ¿Qué número debe quedar en total?",
      },
    },
  );
  sitios(4);
  g.decir(
    "Cuatro operaciones, cuatro sitios donde acordarse de total. Antes de añadir un dato así, cuenta cuántas operaciones lo tocan: con diez, tienes diez sitios donde equivocarte.",
  );
  return g.pasos;
}

function guionComprobar() {
  const g = new Guion({
    precios: [3, 8, 15],
    fallos: { quitarSinRestar: true },
  });
  g.decir(
    "Las reglas ya no están en la cabeza de nadie: comprobar las escribe y las verifica. Se llama después de cada operación.",
  );
  g.correr({ op: "agregar", precio: 12 }, { breve: "agregar(12) termina." });
  g.correr(
    { op: "rebajar", pos: 3, cuanto: 3 },
    { breve: "rebajar(3, 3): el 15 pasa a 12 y total baja 3." },
  );
  g.correr(
    { op: "quitar", pos: 0 },
    {
      breve: "quitar(0): sale el 3. La operación no da ningún error.",
      prediceComprobar: {
        enunciado: "comprobar va a mirar el carrito. ¿Qué regla cae? Tócala.",
        respuesta: "total",
        pista:
          "Los precios siguen en orden. Mira las dos barras: ¿miden lo mismo?",
      },
      alComprobar:
        "afirmar falla aquí, justo tras quitar(0). El fallo tiene nombre y lugar, en vez de un cliente que reclama dos semanas después.",
    },
  );
  g.decir(
    "Al leer código ajeno, busca lo mismo: ¿qué datos dependen unos de otros? ¿Cada operación que toca uno actualiza el otro? Es la pregunta de revisión con mejor rendimiento que existe.",
  );
  return g.pasos;
}

function guionEspejo() {
  const g = new Guion({
    fallos: { quitarSinRestar: true },
    panel: "apagado",
  });
  const m = new ModeloSimple();
  const comparar = () => {
    const iguales = g.c.total === m.total;
    g.medir("tu carrito: total", String(g.c.total), { alerta: !iguales });
    g.medir("el modelo simple", String(m.total), { activa: true });
  };
  comparar();
  g.decir(
    "Otra forma de probar: ejecuta lo mismo en tu estructura y en una lista corriente que suma cuando se lo piden. Es lenta, pero se ve que está bien: ese es el modelo simple.",
  );
  for (const p of [8, 15, 22]) {
    m.agregar(p);
    g.correr({ op: "agregar", precio: p }, { breve: `Los dos reciben ${p}.` });
    comparar();
  }
  g.decir("Tres operaciones, y coinciden.");
  m.quitarValor(15);
  g.correr({ op: "quitar", pos: 1 }, { breve: "Los dos quitan el 15." });
  comparar();
  g.decir(
    "Ya no coinciden: 45 contra 30. No hizo falta escribir la regla: la lista obvia hace de juez. Sirve para cualquier estructura, también las que aún no conoces.",
  );
  return g.pasos;
}

const SEMILLA_TRAMPAS = 11;
const MIL = 1000;

function guionTrampas() {
  const fallos = { quitarSinRestar: true };
  const g = new Guion({ panel: "apagado", fallos });

  const debil = correr(SEMILLA_TRAMPAS, fallos, { tope: MIL, debil: true });
  g.c.items = [...debil.final.items];
  g.c.total = debil.final.total;
  g.medir("«total es un número»", `pasó ${debil.comprobaciones} de ${MIL}`);
  g.decir(
    `Una afirmación demasiado débil: «total es un número». Pasó ${MIL} veces, con el quitar roto y el total falso. Una regla que siempre se cumple no sirve.`,
  );

  g.medidas = [];
  const alFinal = correr(SEMILLA_TRAMPAS, fallos, { tope: MIL, cada: MIL });
  const cadaUna = correr(SEMILLA_TRAMPAS, fallos, { tope: MIL });
  g.medir("sospechosas, al final", String(alFinal.secuencia.length), {
    alerta: true,
  });
  g.medir("tras cada una", "1", { activa: true });
  g.decir(
    `Comprobar solo al final: la regla falla, pero cualquiera de las ${alFinal.secuencia.length} operaciones pudo romperla. Tras cada una, se detiene en la número ${cadaUna.falla! + 1} y no hay duda.`,
  );

  g.medidas = [];
  g.c = Carrito.desde([8, 15], {});
  g.reglas = comprobar(g.c.foto());
  g.panel = "visto";
  g.historia = [];
  g.decir(
    "Código externo. Este carrito está sano y sus operaciones están bien escritas.",
  );
  g.c.total = 0;
  const foto = g.c.foto();
  g.historia = [{ n: 1, texto: "afuera: c.total ← 0", foto, bien: false }];
  g.reglas = comprobar(foto);
  g.decir(
    "Otra parte del programa escribió en total directamente. Ninguna operación del carrito tiene la culpa. Por eso los campos se hacen privados: si solo las operaciones pueden escribir, basta con revisar esas. Eso se llama encapsulación.",
    { fase: "olvida" },
  );

  g.c = Carrito.desde([8, 15], {});
  g.reglas = comprobar(g.c.foto());
  g.historia = [];
  const sana = correr(SEMILLA_TRAMPAS, {}, { tope: MIL });
  g.medir("operaciones", String(MIL));
  g.medir("precios releídos", String(sana.miradas), {
    activa: true,
  });
  g.decir(
    `Comprobar cuesta: en ${MIL} operaciones releyó ${sana.miradas} precios, y sumar la lista en cada una convierte un paso en n. Por eso se activa solo en pruebas: en Rust, con debug_assert!.`,
  );
  return g.pasos;
}

function guionLejos() {
  const g = new Guion({ precios: [3, 8, 15, 22], panel: "apagado" });
  g.decir(
    "Precios en orden y comprobar apagado. Alguien añadió importar, una función nueva que agrega al final sin mirar. Vas a ver ocho operaciones.",
  );
  const ops: { o: Operacion; texto: string }[] = [
    { o: { op: "agregar", precio: 12 }, texto: "agregar(12). Nada raro." },
    { o: { op: "importar", precio: 30 }, texto: "importar(30). Nada raro." },
    { o: { op: "quitar", pos: 0 }, texto: "quitar(0). Nada raro." },
    { o: { op: "importar", precio: 5 }, texto: "importar(5). Ningún error." },
    { o: { op: "agregar", precio: 20 }, texto: "agregar(20). Ningún error." },
    { o: { op: "quitar", pos: 1 }, texto: "quitar(1). Ningún error." },
  ];
  for (const { o, texto } of ops) g.correr(o, { breve: texto });
  g.correr(
    { op: "buscar", precio: 30 },
    { breve: "buscar(30): lo encuentra. Todo parece ir bien." },
  );
  g.correr({ op: "buscar", precio: 5 });
  const culpable = g.historia.findIndex((h) => !h.bien);
  g.decir(
    "buscar(5) dice «no está». Y el 5 está ahí, a la vista. buscar está bien escrita: confió en una regla que alguien rompió antes.",
  );
  g.decir(
    `Era importar(5), la operación ${culpable + 1}. buscar falló ${g.historia.length - 1 - culpable} operaciones después, en un código correcto. Quien investigue revisará primero el código equivocado.`,
    {
      predice: {
        enunciado:
          "¿qué operación rompió la regla? Recorre la historia: toca una para ver el carrito justo después.",
        respuesta: culpable,
        pista:
          "Busca la primera operación tras la que la regla ya no se cumple.",
      },
      toca: "historia",
    },
  );
  g.panel = "visto";
  g.reglas = comprobar(g.c.foto());
  g.decir(
    "Con comprobar encendido, el aviso salta en importar(5), donde se cometió el error. Nombrar la regla acerca el síntoma a la causa.",
  );
  g.decir(
    "Mira importar(30): la misma función, y la regla siguió en pie. Con valores grandes, este fallo puede pasar meses sin verse. Por eso no basta probar un par de ejemplos: hay que comprobar la regla.",
  );
  return g.pasos;
}

function guionResumen() {
  const g = new Guion({ precios: [8, 15, 22] });
  g.decir(
    "Un invariante es lo que debe ser cierto entre una operación y la siguiente: aquí, las dos reglas del panel.",
  );
  g.correr(
    { op: "agregar", precio: 12 },
    {
      breve:
        "Guarda trabajo ya hecho, y por eso toda operación que escribe debe conservarlo.",
    },
  );
  g.correr(
    { op: "quitar", pos: 0 },
    {
      breve:
        "Para encontrar un fallo, supón que la regla vale antes de cada operación y mira si vale después.",
      enUno: true,
    },
  );
  g.c.fallos = { quitarSinRestar: true };
  g.correr(
    { op: "quitar", pos: 0 },
    {
      breve: "Escríbela y compruébala en las pruebas.",
      alComprobar:
        "Así el fallo aparece donde se comete, y no semanas después.",
    },
  );
  return g.pasos;
}

export function guionCarrito(c: CapituloCarrito): readonly PasoInv[] {
  return {
    problema: guionProblema,
    ahorra: guionAhorra,
    redundante: guionRedundante,
    comprobar: guionComprobar,
    espejo: guionEspejo,
    trampas: guionTrampas,
    lejos: guionLejos,
    resumen: guionResumen,
  }[c]();
}

export class CarritoLibre {
  g: Guion;
  constructor(fallos: Fallos = {}) {
    this.g = new Guion({ precios: [8, 15, 22], fallos });
    this.g.decir(
      "El carrito es tuyo. Cada operación se comprueba al terminar. Activa un fallo y mira qué regla cae.",
    );
  }
  operar(o: Operacion) {
    const desde = this.g.pasos.length;
    const crudos = this.g.correr(o);
    return { pasos: this.g.pasos.slice(desde), final: crudos.at(-1)! };
  }
}

export type FalloPrueba = "ninguno" | "quitar" | "largo";

export const FALLOS_PRUEBA: Readonly<Record<FalloPrueba, Fallos>> = {
  ninguno: {},
  quitar: { quitarSinRestar: true },
  largo: { agregarLargo: true },
};

export const SEMILLA_INICIAL = 71;

function opcionesDe(n: number) {
  const valores = [...new Set([Math.max(1, n - 2), n, n + 3])];
  return valores
    .sort((a, b) => a - b)
    .map((v) => ({ valor: v, etiqueta: String(v) }));
}

export function guionPrueba(
  semilla: number,
  cual: FalloPrueba,
): readonly PasoInv[] {
  const fallos = FALLOS_PRUEBA[cual];
  const corrida = correr(semilla, fallos);
  const g = new Guion({ fallos });
  g.decir(
    "En vez de escribir ejemplos, escribes la regla y el programa genera los casos: elige operaciones al azar, las aplica y llama a comprobar tras cada una. Eso es una prueba de propiedades.",
  );
  if (corrida.falla === undefined) {
    const visibles = corrida.secuencia.slice(0, 6);
    for (const o of visibles)
      g.correr(o, {
        breve: `${nombreOp(o)}. comprobar: todo bien.`,
        enUno: true,
      });
    g.medir("operaciones", OPERACIONES.toLocaleString("es"), { activa: true });
    g.c = new Carrito(fallos);
    for (const o of corrida.secuencia) g.c.ejecutar(o);
    g.reglas = comprobar(g.c.foto());
    g.decir(
      `Corrió ${OPERACIONES.toLocaleString("es")} operaciones y ninguna rompió las reglas. Activa un fallo arriba y vuelve a lanzarla.`,
    );
    return g.pasos;
  }
  const secuencia = corrida.secuencia;
  secuencia.forEach((o, k) => {
    g.medir("operación", String(k + 1), { activa: true });
    const ultima = k === corrida.falla;
    g.correr(o, {
      breve: ultima
        ? `Se detiene en la operación ${k + 1}: ${nombreOp(o)} rompió una regla. La misma semilla repite el mismo camino.`
        : `Operación ${k + 1}: ${nombreOp(o)}. comprobar: todo bien.`,
      enUno: true,
    });
  });
  const hechos = g.historia;
  const { intentos, final } = reducir(secuencia, fallos);
  const numero = new Map(secuencia.map((o, k) => [o, k + 1]));
  let vivos = new Set(hechos.map((h) => h.n));
  const dibujo = (probando: readonly number[] = []) =>
    hechos.map((h) => ({
      ...h,
      fuera: !vivos.has(h.n),
      probando: probando.includes(h.n),
    }));
  intentos.forEach((t, k) => {
    const fuera = t.quitadas.map((q) => numero.get(t.antes[q]!)!);
    const cuales =
      fuera.length === 1
        ? `la operación ${fuera[0]}`
        : `${fuera.length} operaciones`;
    const pregunta =
      k === 0
        ? {
            predice: {
              enunciado: `el fallo apareció tras ${secuencia.length} operaciones. ¿Cuántas hacen falta de verdad? Piensa en qué necesita ese fallo.`,
              respuesta: final.length,
              opciones: opcionesDe(final.length),
              pista:
                "Quita lo que no ayuda a romper la regla, y cuenta lo que queda.",
            },
          }
        : {};
    if (t.sigue) vivos = new Set(t.queda.map((o) => numero.get(o)!));
    g.decir(
      t.sigue
        ? `Reduce: sin ${cuales} sigue fallando, así que sobraban. Quedan ${t.queda.length}.`
        : `Reduce: sin ${cuales} ya no falla. Esas se quedan.`,
      { historia: dibujo(t.sigue ? [] : fuera), reduce: true, ...pregunta },
    );
  });
  const corto = new Carrito(fallos);
  for (const o of final) corto.ejecutar(o);
  g.decir(
    `El caso mínimo: ${final.map(nombreOp).join(", ")}. De ${secuencia.length} operaciones quedaron ${final.length}, y cualquiera puede repetirlo a mano. En Rust, la biblioteca proptest hace todo esto.`,
    {
      foto: corto.foto(),
      reglas: comprobar(corto.foto()),
      historia: dibujo(),
    },
  );
  return g.pasos;
}
