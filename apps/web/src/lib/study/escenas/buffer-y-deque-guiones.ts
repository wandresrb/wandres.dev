import {
  Anillo,
  AnilloCeldaLibre,
  AnilloDosIndices,
  Guion,
  calculoAtras,
  numero,
  type Errores,
  type Fase,
  type Foto,
  type Modo,
  type PasoAnillo,
  type Valor,
} from "./buffer-y-deque";

const opcionesDe = (...v: number[]) =>
  v.map((n) => ({ valor: n, etiqueta: String(n) }));

export function guionProblema(): PasoAnillo[] {
  const c = 8;
  const celdas: (Valor | null)[] = Array.from({ length: c }, () => null);
  let inicio = 0;
  let fin = 0;
  const pasos: PasoAnillo[] = [];
  const paso = (fase: Fase, texto: string, extra: Partial<PasoAnillo> = {}) => {
    const p: PasoAnillo = {
      fase,
      forma: "recta",
      texto,
      foto: { c, celdas: [...celdas], inicio, fin, longitud: fin - inicio },
      ...extra,
    };
    pasos.push(p);
    return p;
  };
  const encolar = (...vs: number[]) => {
    const foco: number[] = [];
    for (const v of vs) {
      celdas[fin] = v;
      foco.push(fin);
      fin++;
    }
    return foco;
  };
  const desencolar = () => {
    const x = celdas[inicio]!;
    celdas[inicio] = null;
    inicio++;
    return x;
  };

  paso(
    "inicio",
    "Una cocina guarda sus pedidos en 8 celdas seguidas. Para no correr nada, recuerda dos números: inicio, el primer pedido, y fin, la primera celda libre.",
  );
  let foco = encolar(10);
  paso("entra", "Llega el pedido 10. Se escribe en fin, y fin avanza.", {
    foco,
  });
  foco = encolar(20, 30, 40, 50);
  paso("entra", "Llegan cuatro más. fin ya va en la celda 5.", { foco });
  let x = desencolar();
  const sale = paso(
    "sale",
    `Sale el ${x}. Ninguno se movió: solo inicio avanzó a la celda 1. En la clase anterior esto corría cuatro valores.`,
    { foco: [0], devuelto: x },
  );
  sale.predice = {
    enunciado: "Sale el pedido 10. ¿Cuántos valores cambian de celda?",
    respuesta: 0,
    opciones: opcionesDe(0, 1, 4),
    pista: "Para sacar el primero basta con recordar otra celda de inicio.",
  };
  sale.ocultar = true;
  x = desencolar();
  const y = desencolar();
  paso(
    "sale",
    `Salen el ${x} y el ${y}. inicio llega a la celda 3, y detrás quedan celdas libres.`,
    {
      foco: [1, 2],
      devuelto: y,
    },
  );
  foco = encolar(60, 70, 80);
  paso("entra", "Llegan 60, 70 y 80. fin pasa a 8: ya no hay celda ahí.", {
    foco,
  });
  const lleno = paso(
    "fuera",
    "Hay 3 celdas libres y el 90 no entra: fin apunta a una celda que no existe. El array está lleno por la derecha y vacío por la izquierda.",
    { alerta: "datos[8] no existe", foco: [0, 1, 2] },
  );
  lleno.predice = {
    enunciado: "Llega el 90. ¿Cuántas celdas libres tiene el array?",
    respuesta: 3,
    opciones: opcionesDe(0, 3, 5),
    pista: "Cuenta las celdas vacías, también las de la izquierda.",
  };
  lleno.ocultar = true;
  paso(
    "inicio",
    "Correr todo a la izquierda volvería a costar un movimiento por valor. Lo que hace falta es otra cosa: que después de la celda 7 venga la 0.",
  );
  return pasos;
}

function guionVuelta() {
  const g = new Guion(
    Anillo.desde<Valor>([null, null, null, 40, 50, 60, 70, 80], 3, 5),
  );
  g.forma = "recta";
  g.paso(
    "inicio",
    "El mismo array, y el 90 sigue esperando. Mira qué pasa si juntas los dos extremos.",
  );
  g.forma = "anillo";
  g.paso(
    "inicio",
    "Ahora la celda 7 está junto a la 0. Arriba, lo que imaginas. Abajo, lo que hay en memoria: las mismas celdas, sin mover nada.",
  );
  g.atras(90, {
    nombre: "encolar",
    texto:
      "El 90 va en la celda 0. Dio la vuelta, y nadie se movió. Fíjate en que abajo fin salta de un extremo al otro.",
    predice: {
      enunciado: "¿En qué celda se escribe el 90? Tócala en el anillo.",
      pista:
        "Sigue el anillo desde la celda 7, en el sentido de las agujas del reloj.",
    },
  });
  g.quitaFrente({
    nombre: "desencolar",
    texto:
      "Sale el 40. inicio avanza a la celda 4 y deja un hueco útil: el anillo podrá reusarlo.",
  });
  g.atras(100, { nombre: "encolar" });
  g.atras(110, { nombre: "encolar" });
  g.quitaFrente({ nombre: "desencolar" });
  g.quitaFrente({ nombre: "desencolar" });
  g.quitaFrente({ nombre: "desencolar" });
  const ultimo = g.quitaFrente({
    nombre: "desencolar",
    texto:
      "Sale el 80, de la última celda. inicio también da la vuelta, a la 0.",
  });
  ultimo.predice = {
    enunciado: "Después del 80, ¿qué pedido sale? Tócalo en el anillo.",
    respuesta: 0,
    pista:
      "Sigue el anillo desde inicio, en el sentido de las agujas del reloj.",
  };
  ultimo.toca = "celda";
  ultimo.ocultar = true;
  g.paso(
    "inicio",
    "El orden en que salen no es el orden en que están en memoria. Los valores están en inicio, inicio + 1, …, inicio + longitud − 1, todo módulo 8. Se le llama orden lógico.",
  );
  return g.pasos;
}

function guionResto() {
  const c = 8;
  const pasos: PasoAnillo[] = [];
  const vacio = Array.from({ length: c }, () => null);
  const paso = (a: number, texto: string, extra: Partial<PasoAnillo> = {}) => {
    const resto = a % c;
    const p: PasoAnillo = {
      fase: "inicio",
      forma: "anillo",
      texto,
      foto: { c, celdas: vacio, inicio: resto, fin: null, longitud: null },
      foco: [resto],
      nombreMarca: "a mod 8",
      conteo: { a, cociente: Math.floor(a / c), resto, c },
      ...extra,
    };
    pasos.push(p);
    return p;
  };
  const toca = (p: PasoAnillo, a: number) => {
    p.predice = {
      enunciado: `¿Dónde queda ${a} mod 8? Toca la celda.`,
      respuesta: a % c,
      pista: "Quita todos los ochos que puedas: lo que sobra es la celda.",
    };
    p.toca = "celda";
    p.ocultar = true;
    return p;
  };
  paso(
    5,
    "a mod c es lo que sobra al dividir a entre c. 5 entre 8 cabe 0 veces y sobran 5.",
  );
  paso(6, "6 entre 8: sobran 6. Por ahora el resto es el mismo número.");
  paso(7, "7 entre 8: sobran 7. Es la última celda.");
  toca(
    paso(8, "8 entre 8 cabe una vez y no sobra nada. La cuenta vuelve a 0."),
    8,
  );
  paso(9, "9 entre 8 cabe una vez y sobra 1.");
  toca(
    paso(10, "El número sigue creciendo y el resto da vueltas de 0 a 7."),
    10,
  );
  paso(
    11,
    "Si la capacidad es una potencia de 2 hay un atajo. Los tres últimos bits de un número son justo su resto entre 8, y separarlos con & 7 es mucho más rápido que dividir. Por eso muchos buffers reales fuerzan capacidades de 8, 16 o 1024.",
    {
      bits: {
        a: (11).toString(2).padStart(4, "0"),
        mascara: (7).toString(2).padStart(4, "0"),
        resto: (11 & 7).toString(2).padStart(4, "0"),
      },
    },
  );
  return pasos;
}

function guionCuenta() {
  const g = new Guion(new Anillo<Valor>(4));
  const nombre = "encolar";
  g.paso(
    "inicio",
    "El anillo solo guarda inicio y longitud. fin no se guarda: se calcula, con una cuenta. Sigue esta cola de 4 celdas.",
  );
  g.atras(10, { nombre });
  g.atras(20, { nombre });
  g.atras(30, { nombre });
  g.quitaFrente({ nombre: "desencolar" });
  g.quitaFrente({
    nombre: "desencolar",
    texto:
      "desencolar: devuelve el 20. inicio ← (1 + 1) mod 4 = 2. La celda queda sin uso: lo que haya ahí ya no cuenta.",
  });
  g.atras(40, {
    nombre,
    predice: {
      enunciado: "encolar(40). Haz la cuenta y toca la celda.",
      pista: "(inicio + longitud) mod 4.",
    },
  });
  g.atras(50, {
    nombre,
    predice: {
      enunciado: "encolar(50). Haz la cuenta y toca la celda.",
      pista: "2 + 2 = 4, y 4 entre 4 no deja resto.",
    },
  });
  g.atras(60, { nombre });
  g.atras(70, {
    nombre,
    predice: {
      enunciado: "encolar(70). ¿Dónde caería, si solo hicieras la cuenta?",
      pista: "2 + 4 = 6. Quita los cuatros que puedas.",
    },
  });
  g.quitaFrente({ nombre: "desencolar" });
  g.paso(
    "inicio",
    "En ningún paso se movió un valor: solo cambiaron dos números. Cada operación es O(1) incluso en el peor caso, sin promedios, y eso importa en audio o en redes, donde una pausa para copiar se nota como un corte.",
  );
  return g.pasos;
}

export type Politica = "rechazar" | "sobrescribir" | "crecer";

export function guionPolitica(politica: Politica | undefined): PasoAnillo[] {
  const g = new Guion(Anillo.desde<Valor>([50, 60, 30, 40], 2, 4));
  g.paso(
    "inicio",
    "El anillo está lleno y llega el 70. No hay una respuesta correcta: depende del uso. Elige abajo.",
  );
  if (politica === "rechazar")
    g.paso(
      "lleno",
      "encolar devuelve «lleno» y quien produce debe esperar. Es lo que protege a un sistema de saturarse.",
      { foco: [g.a.fin], calculo: calculoAtras(g.a) },
    );
  if (politica === "sobrescribir") {
    const celda = g.a.inicio;
    const perdido = g.a.celdas[celda]!;
    g.a.sobrescribir(70);
    g.paso(
      "pisa",
      `El ${perdido}, el más viejo, se pierde: se escribe encima e inicio avanza. Para guardar los últimos 1000 eventos, lo antiguo ya no interesa. Así funciona el registro del kernel de Linux.`,
      { foco: [celda], devuelto: perdido },
    );
  }
  if (politica === "crecer") {
    g.crecer("logico");
    g.atras(70, {
      nombre: "encolar",
      texto:
        "Se copió a un bloque mayor y el 70 entra. Ya es una cola de longitud variable, a cambio de una pausa para copiar.",
    });
  }
  return g.pasos;
}

export type DisenoLleno = "dos-indices" | "longitud" | "celda-libre";

function fotoIndices(
  a: { celdas: readonly (Valor | null)[]; inicio: number; fin: number },
  longitud: number | null,
): Foto {
  return {
    c: a.celdas.length,
    celdas: a.celdas,
    inicio: a.inicio,
    fin: a.fin,
    longitud,
  };
}

export function guionLleno(diseno: DisenoLleno): PasoAnillo[] {
  const base = { forma: "anillo" as const };
  if (diseno === "dos-indices") {
    const a = new AnilloDosIndices<Valor>(4);
    const pasos: PasoAnillo[] = [
      {
        ...base,
        fase: "inicio",
        texto:
          "Guardemos solo inicio y fin. Vacía, inicio = fin = 0: parece sensato decir que eso significa «vacía».",
        foto: fotoIndices(a, null),
      },
    ];
    for (const x of [10, 20, 30, 40]) {
      const celda = a.fin;
      a.agregar(x);
      pasos.push({
        ...base,
        fase: "entra",
        texto: `Se escribe el ${x} en la celda ${celda} y fin avanza a ${a.fin}.`,
        foto: fotoIndices(a, null),
        foco: [celda],
      });
    }
    pasos.push({
      ...base,
      fase: "inicio",
      texto: `Tiene 4 valores, y el código pregunta si inicio = fin: responde ${a.pareceVacia ? "«vacía»" : "«no vacía»"}. Los 4 valores se perdieron de vista. No da error.`,
      foto: fotoIndices(a, null),
      alerta: "Llena, y parece vacía",
      oculto: true,
      predice: {
        enunciado:
          "Esto es lo único que ve el código: inicio = 0 y fin = 0. ¿Cómo está la cola?",
        respuesta: "no-se",
        opciones: [
          { valor: "vacia", etiqueta: "Vacía" },
          { valor: "llena", etiqueta: "Llena" },
          { valor: "no-se", etiqueta: "No se puede saber" },
        ],
        pista: "Una cola vacía y una llena dan esos mismos dos números.",
      },
    });
    return pasos;
  }
  if (diseno === "longitud") {
    const g = new Guion(new Anillo<Valor>(4));
    g.paso(
      "inicio",
      "El mismo anillo, guardando longitud en lugar de fin. Vacía: longitud = 0.",
    );
    for (const x of [10, 20, 30, 40]) g.atras(x, { nombre: "encolar" });
    g.paso(
      "inicio",
      "Llena: fin da 0, igual que inicio. Pero longitud = 4, así que no hay duda.",
    );
    for (let i = 0; i < 4; i++) g.quitaFrente({ nombre: "desencolar" });
    g.paso(
      "inicio",
      "Vacía otra vez: inicio y fin vuelven a coincidir, y longitud = 0. Esta es la forma que usamos aquí.",
    );
    return g.pasos;
  }
  const a = new AnilloCeldaLibre<Valor>(4);
  const pasos: PasoAnillo[] = [
    {
      ...base,
      fase: "inicio",
      texto:
        "Otra salida: sigues guardando inicio y fin, pero una celda se queda siempre libre. Vacía sigue siendo inicio = fin.",
      foto: fotoIndices(a, null),
    },
  ];
  for (const x of [10, 20, 30]) {
    const celda = a.fin;
    a.agregar(x);
    pasos.push({
      ...base,
      fase: "entra",
      texto: `Se escribe el ${x} en la celda ${celda} y fin avanza a ${a.fin}.`,
      foto: fotoIndices(a, null),
      foco: [celda],
    });
  }
  pasos.push({
    ...base,
    fase: "lleno",
    texto: `El 40 no entra: (${a.fin} + 1) mod 4 = ${a.inicio}, que es inicio. Eso significa «llena», y nunca es igual a inicio = fin.`,
    foto: fotoIndices(a, null),
    reservada: a.fin,
    calculo: {
      nombre: "fin + 1",
      suma: `${a.fin} + 1`,
      a: a.fin + 1,
      res: (a.fin + 1) % 4,
      c: 4,
    },
  });
  pasos.push({
    ...base,
    fase: "inicio",
    texto:
      "Se paga con una celda: de 4 solo se usan 3. Es la forma habitual cuando dos hilos comparten el anillo y no pueden tocar el mismo contador.",
    foto: fotoIndices(a, null),
    reservada: a.fin,
  });
  return pasos;
}

function guionDeque() {
  const g = new Guion(new Anillo<Valor>(4));
  g.paso(
    "inicio",
    "El mismo anillo, y dos operaciones nuevas. Por atrás ya sabes. Para meter por delante, inicio retrocede una celda y se escribe ahí.",
  );
  g.atras(1);
  g.frente(2, {
    predice: {
      enunciado:
        "agregar_frente(2). inicio retrocede desde 0: ¿en qué celda cae?",
      pista: "Antes de la celda 0, en el anillo, está la última.",
    },
  });
  g.frente(3, {
    predice: {
      enunciado: "agregar_frente(3). ¿En qué celda cae?",
      pista: "inicio está en 3: retrocede una.",
    },
  });
  g.atras(4);
  g.paso(
    "inicio",
    "Mira el orden lógico: 3, 2, 1, 4. En memoria se lee 1, 4, 3, 2. Lo que manda es inicio.",
  );
  g.quitaFrente();
  g.quitaAtras({
    predice: {
      enunciado: "quitar_atras. ¿Qué celda se libera? Tócala.",
      pista: "Es el último del orden lógico: (inicio + longitud − 1) mod 4.",
    },
  });
  g.paso(
    "inicio",
    "Cuatro operaciones O(1) y ningún valor movido. Sirve de pila y de cola a la vez, y leer la posición i es otra cuenta: datos[(inicio + i) mod c]. Esto es una deque, cola de dos extremos.",
  );
  return g.pasos;
}

export const restoConSigno = (a: number, c: number) => a % c;
export const restoHaciaAbajo = (a: number, c: number) =>
  a - c * Math.floor(a / c);

export function guionResta(sinC: boolean): PasoAnillo[] {
  const g = new Guion(new Anillo<Valor>(4), { sinC });
  g.paso(
    "inicio",
    "inicio está en 0 y hay que retroceder una celda. La cuenta parece obvia: (inicio − 1) mod c. Antes de seguir, comprueba cuánto da.",
  );
  const p = g.frente(5, {
    texto: `Sumando c, la cuenta nunca baja de 0: (0 − 1 + 4) mod 4 = 3. El frente salta a la última celda.`,
  });
  p.predice = {
    enunciado: "En C, Java, JavaScript o Rust, ¿cuánto da −1 % 4?",
    respuesta: restoConSigno(-1, 4),
    opciones: [
      { valor: restoConSigno(-1, 4), etiqueta: numero(restoConSigno(-1, 4)) },
      {
        valor: restoHaciaAbajo(-1, 4),
        etiqueta: String(restoHaciaAbajo(-1, 4)),
      },
      { valor: 1, etiqueta: "1" },
    ],
    pista:
      "En esos lenguajes el resto conserva el signo del número que divides.",
  };
  p.ocultar = true;
  if (sinC) {
    g.paso(
      "fuera",
      `Da ${numero(restoConSigno(-1, 4))} y no ${restoHaciaAbajo(-1, 4)}. Python sí daría ${restoHaciaAbajo(-1, 4)}. Y en Rust, con un índice sin signo, restar a 0 detiene el programa. No lo dejes al azar: suma c antes.`,
      {
        calculo: {
          nombre: "inicio − 1",
          suma: "0 − 1",
          a: -1,
          res: restoConSigno(-1, 4),
          c: 4,
        },
        foto: { ...g.foto(), inicio: -1 },
        alerta: "datos[−1] no existe",
      },
    );
    return g.pasos;
  }
  g.frente(6);
  g.frente(7);
  g.paso(
    "inicio",
    "Con + c funciona en cualquier lenguaje, sea cual sea el signo de su %. Activa el error abajo y mira qué pasa sin él.",
  );
  return g.pasos;
}

export function guionCrecer(modo: Modo): PasoAnillo[] {
  const g = new Guion(Anillo.desde<Valor>([7, 8, 5, 6], 2, 4));
  g.paso(
    "inicio",
    "Una deque llena, con inicio en 2: el orden lógico es 5, 6, 7, 8. Llega el 9 y hay que crecer. Copiar a un bloque mayor tiene una trampa.",
  );
  g.crecer(modo, modo === "logico" ? { predecirEn: 2 } : {});
  g.atras(9);
  if (modo === "tal-cual")
    g.paso(
      "inicio",
      "No hay error: devuelve basura. La cuenta del mod cambió porque ahora c es 8, y las celdas siguen donde servían para c = 4.",
      { alerta: "Devuelve basura, sin avisar" },
    );
  else
    g.paso(
      "inicio",
      "Copiar en orden lógico cuesta un movimiento por valor, pero solo cada vez que se duplica. Repartido, agregar por cualquier lado es O(1) amortizado: la misma cuenta del vector.",
    );
  return g.pasos;
}

export const MAXIMO_LIBRE = 8;

export class AnilloLibre {
  private readonly g: Guion;

  constructor(errores: Errores = {}) {
    this.g = new Guion(new Anillo<Valor>(4), errores);
  }

  get anillo() {
    return this.g.a;
  }

  private tras(accion: () => void): PasoAnillo[] {
    const desde = this.g.pasos.length;
    accion();
    return this.g.pasos.slice(desde);
  }

  primero() {
    return this.tras(() =>
      this.g.paso(
        "inicio",
        "La deque es tuya: mete y saca por los dos lados. Llénala y crecerá una vez, de 4 a 8.",
      ),
    );
  }

  private conSitio(agregar: () => void) {
    return this.tras(() => {
      const a = this.g.a;
      if (a.lleno && a.c < MAXIMO_LIBRE)
        this.g.crecer(this.g.errores.talCual ? "tal-cual" : "logico");
      agregar();
    });
  }

  atras(x: Valor) {
    return this.conSitio(() => this.g.atras(x));
  }
  frente(x: Valor) {
    return this.conSitio(() => this.g.frente(x));
  }
  quitaFrente() {
    return this.tras(() => this.g.quitaFrente());
  }
  quitaAtras() {
    return this.tras(() => this.g.quitaAtras());
  }
}

export type CapituloAnillo =
  "problema" | "vuelta" | "resto" | "cuenta" | "deque";

export function guionAnillo(capitulo: CapituloAnillo): PasoAnillo[] {
  if (capitulo === "problema") return guionProblema();
  if (capitulo === "vuelta") return guionVuelta();
  if (capitulo === "resto") return guionResto();
  if (capitulo === "cuenta") return guionCuenta();
  return guionDeque();
}
