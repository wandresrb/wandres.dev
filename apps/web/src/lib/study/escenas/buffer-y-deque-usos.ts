import { Anillo, type Pregunta } from "./buffer-y-deque";
import { medirVaciado } from "./pilas-y-colas";

const miles = (n: number) => n.toLocaleString("es");

export type FaseVentana =
  "inicio" | "mira" | "descarta" | "entra" | "caduca" | "maximo" | "fin";

export interface PasoVentana {
  texto: string;
  predice?: Pregunta | undefined;
  ocultar?: boolean;
  toca?: "deque";
  fase: FaseVentana;
  i: number;
  desde: number;
  deque: readonly number[];
  maximos: readonly number[];
  foco?: number;
  operaciones: number;
}

export interface Ventana {
  pasos: PasoVentana[];
  maximos: number[];
  operaciones: number;
  bruta: number;
}

export function maximoVentana(valores: readonly number[], k: number): Ventana {
  const n = valores.length;
  const d = new Anillo<number>(Math.max(n, 1));
  const maximos: number[] = [];
  const pasos: PasoVentana[] = [];
  let operaciones = 0;
  let predijoDescarte = false;
  let predijoCaduca = false;

  const lista = () => d.orden() as number[];
  const valorDe = (p: number) => valores[p]!;
  const paso = (
    fase: FaseVentana,
    i: number,
    texto: string,
    extra: Partial<PasoVentana> = {},
  ) => {
    const p: PasoVentana = {
      fase,
      i,
      desde: Math.max(0, i - k + 1),
      deque: lista(),
      maximos: [...maximos],
      operaciones,
      texto,
      ...extra,
    };
    pasos.push(p);
    return p;
  };

  paso(
    "inicio",
    -1,
    `El máximo de cada ventana de ${k} valores. La deque guarda las posiciones de los candidatos, con valores de mayor a menor: el frente siempre es el máximo.`,
  );
  for (let i = 0; i < n; i++) {
    const v = valorDe(i);
    const descartados: number[] = [];
    for (const p of [...lista()].reverse()) {
      if (valorDe(p) > v) break;
      descartados.push(p);
    }
    const ultimo = lista().at(-1);
    paso(
      "mira",
      i,
      ultimo === undefined
        ? `Llega el ${v} y la deque está vacía.`
        : descartados.length
          ? `Llega el ${v}. Mira los candidatos desde atrás.`
          : `Llega el ${v}. El de atrás, ${valorDe(ultimo)}, es mayor: puede quedarse.`,
      {
        foco: i,
      },
    );
    if (!predijoDescarte && descartados.length >= 2) {
      predijoDescarte = true;
      const previo = pasos.at(-1)!;
      previo.predice = {
        enunciado: `Entra el ${v}. ¿Cuántos candidatos deja sin futuro?`,
        respuesta: descartados.length,
        opciones: [0, 1, 2]
          .filter((x) => x !== descartados.length)
          .concat(descartados.length)
          .sort((a, b) => a - b)
          .map((x) => ({ valor: x, etiqueta: String(x) })),
        pista:
          "Sobran los menores o iguales: el nuevo es mayor y sale más tarde.",
      };
    }
    while (!d.vacia && valorDe(lista().at(-1)!) <= v) {
      const p = d.quitarAtras()!;
      operaciones++;
      paso(
        "descarta",
        i,
        `Sale por atrás el ${valorDe(p)}: ya nunca será máximo, porque el ${v} es mayor y dura más.`,
        { foco: p },
      );
    }
    d.agregarAtras(i);
    operaciones++;
    paso("entra", i, `El ${v} entra por atrás.`, { foco: i });
    const frente = lista()[0]!;
    if (frente <= i - k) {
      d.quitarFrente();
      operaciones++;
      const caduca = paso(
        "caduca",
        i,
        `La ventana ya empieza en la posición ${i - k + 1}: el ${valorDe(frente)}, de la posición ${frente}, sale por el frente.`,
        { foco: frente },
      );
      if (!predijoCaduca) {
        predijoCaduca = true;
        caduca.predice = {
          enunciado:
            "¿Qué candidato se quedó fuera de la ventana? Tócalo en la deque.",
          respuesta: frente,
          pista:
            "Compara la posición de cada candidato con el borde izquierdo de la ventana.",
        };
        caduca.toca = "deque";
        caduca.ocultar = true;
      }
    }
    if (i >= k - 1) {
      const m = valorDe(lista()[0]!);
      maximos.push(m);
      paso("maximo", i, `El frente es el máximo de esta ventana: ${m}.`, {
        foco: lista()[0]!,
      });
    }
  }
  const bruta = Math.max(0, n - k + 1) * k;
  const larga = medirVentana(10_000, 100);
  paso(
    "fin",
    n - 1,
    `Cada valor entró una vez y salió, como mucho, una vez: ${operaciones} operaciones de deque. Mirar cada ventana entera serían ${bruta} lecturas. Hay bucles dentro del bucle, y aun así es O(n): con 10.000 valores y ventanas de 100, ${miles(larga.operaciones)} contra ${miles(larga.bruta)}.`,
  );
  return { pasos, maximos, operaciones, bruta };
}

export function medirVentana(n: number, k: number, semilla = 42) {
  let s = semilla;
  const valores = Array.from({ length: n }, () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s % 1000;
  });
  const d = new Anillo<number>(n);
  let operaciones = 0;
  for (let i = 0; i < n; i++) {
    while (!d.vacia && valores[d.leer(d.longitud - 1)!]! <= valores[i]!) {
      d.quitarAtras();
      operaciones++;
    }
    d.agregarAtras(i);
    operaciones++;
    if (d.leer(0)! <= i - k) {
      d.quitarFrente();
      operaciones++;
    }
  }
  let bruta = 0;
  for (let i = 0; i + k <= n; i++) for (let j = 0; j < k; j++) bruta++;
  return { operaciones, bruta };
}

export class VectorContado {
  private datos: (number | undefined)[] = [undefined];
  longitud = 0;
  operaciones = 0;
  peor = 0;

  private crecer() {
    if (this.longitud < this.datos.length) return 0;
    const nuevo: (number | undefined)[] = Array.from({
      length: this.datos.length * 2,
    });
    for (let i = 0; i < this.longitud; i++) {
      nuevo[i] = this.datos[i];
      this.operaciones++;
    }
    this.datos = nuevo;
    return this.longitud;
  }

  private anotar(costo: number) {
    this.peor = Math.max(this.peor, costo);
  }

  alFinal(x: number) {
    const copia = this.crecer();
    this.datos[this.longitud++] = x;
    this.operaciones++;
    this.anotar(copia + 1);
  }

  alInicio(x: number) {
    const copia = this.crecer();
    for (let i = this.longitud; i > 0; i--) {
      this.datos[i] = this.datos[i - 1];
      this.operaciones++;
    }
    this.datos[0] = x;
    this.operaciones++;
    this.longitud++;
    this.anotar(copia + this.longitud);
  }
}

export class DequeContada {
  anillo = new Anillo<number>(1);
  operaciones = 0;
  peor = 0;

  private crecer() {
    if (!this.anillo.lleno) return 0;
    const copia = this.anillo.longitud;
    this.operaciones += copia;
    this.anillo.crecer("logico");
    return copia;
  }

  private anotar(costo: number) {
    this.peor = Math.max(this.peor, costo);
  }

  alFinal(x: number) {
    const copia = this.crecer();
    this.anillo.agregarAtras(x);
    this.operaciones++;
    this.anotar(copia + 1);
  }

  alInicio(x: number) {
    const copia = this.crecer();
    this.anillo.agregarFrente(x);
    this.operaciones++;
    this.anotar(copia + 1);
  }

  hacerContiguo() {
    const { inicio, longitud, c } = this.anillo;
    return inicio + longitud > c ? longitud : 0;
  }
}

export function medirAlFinal(n: number) {
  const v = new VectorContado();
  const d = new DequeContada();
  for (let i = 0; i < n; i++) {
    v.alFinal(i);
    d.alFinal(i);
  }
  return { vector: v.operaciones, deque: d.operaciones };
}

export function medirAlInicio(n: number) {
  const v = new VectorContado();
  const d = new DequeContada();
  for (let i = 0; i < n; i++) {
    v.alInicio(i);
    d.alInicio(i);
  }
  return { vector: v.operaciones, deque: d.operaciones };
}

export function medirVaciar(n: number) {
  const anillo = new Anillo<number>(n);
  for (let i = 0; i < n; i++) anillo.agregarAtras(i);
  let operaciones = 0;
  while (!anillo.vacia) {
    anillo.quitarFrente();
    operaciones++;
  }
  return { vector: medirVaciado(n).ingenua, deque: operaciones };
}

export function medirPeorOperacion(n: number) {
  const v = new VectorContado();
  const fijo = new Anillo<number>(n);
  let peor = 0;
  for (let i = 0; i < n; i++) {
    v.alFinal(i);
    if (fijo.agregarAtras(i)) peor = Math.max(peor, 1);
  }
  return { vector: v.peor, deque: peor };
}

export function medirLectura(n: number) {
  const d = new Anillo<number>(n);
  for (let i = 0; i < n; i++) d.agregarAtras(i);
  return { vector: 1, deque: d.leer(n - 1) === n - 1 ? 2 : 0 };
}

export function medirContiguo(n: number) {
  const d = new DequeContada();
  for (let i = 0; i < n; i++) {
    if (i % 2) d.alFinal(i);
    else d.alInicio(i);
  }
  return { vector: 0, deque: d.hacerContiguo() };
}

export interface MedidaDeque {
  forma: "barras" | "linea";
  eje: readonly (string | number)[];
  ejeNombre: string;
  series: readonly {
    nombre: string;
    valores: readonly (number | null)[];
    foco?: boolean;
  }[];
  hasta?: number;
}

export interface PasoCostoDeque {
  texto: string;
  predice?: Pregunta | undefined;
  medida: MedidaDeque;
  filas: number;
  codigo: readonly string[];
}

export interface TablaCosto {
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
}

const TABLA: TablaCosto = {
  columnas: ["Operación", "Array dinámico", "Deque"],
  filas: [
    ["agregar al final", "O(1) amortizado", "O(1) amortizado"],
    ["agregar al inicio", "O(n)", "O(1) amortizado"],
    ["quitar del inicio", "O(n)", "O(1)"],
    ["leer la posición i", "O(1)", "O(1), con una cuenta más"],
    ["peor operación suelta", "O(n)", "O(1), sin crecer"],
    ["obtener un bloque contiguo", "gratis", "O(n) si está partida"],
  ],
};

const NS = [800, 1600, 2400, 3200];

function serie(
  ns: readonly number[],
  medir: (n: number) => { vector: number; deque: number },
  ejeNombre: string,
  forma: MedidaDeque["forma"] = "linea",
  nombreDeque = "deque",
): MedidaDeque {
  const m = ns.map(medir);
  return {
    forma,
    eje: ns.map(miles),
    ejeNombre,
    series: [
      { nombre: "array dinámico", valores: m.map((x) => x.vector) },
      { nombre: nombreDeque, valores: m.map((x) => x.deque), foco: true },
    ],
  };
}

const ultimo = (m: MedidaDeque, k: number) =>
  miles(m.series[k]!.valores.at(-1) as number);

export function guionCostoDeque(): {
  pasos: PasoCostoDeque[];
  tabla: TablaCosto;
} {
  const final = serie(NS, medirAlFinal, "valores agregados al final", "barras");
  const inicio = serie(NS, medirAlInicio, "valores agregados al inicio");
  const vaciar = serie(NS, medirVaciar, "valores quitados del inicio");
  const leer = serie(NS, medirLectura, "valores guardados", "barras");
  const peor = serie(
    NS,
    medirPeorOperacion,
    "valores guardados",
    "barras",
    "anillo fijo",
  );
  const contiguo = serie(NS, medirContiguo, "valores guardados", "barras");

  const [v1, v2] = inicio.series[0]!.valores as [number, number];
  const pasos: PasoCostoDeque[] = [
    {
      texto: `Se agregan valores al final y se cuenta cada escritura. Con ${miles(NS.at(-1)!)} valores: ${ultimo(final, 0)} en el array y ${ultimo(final, 1)} en la deque. Por detrás, la deque no ahorra nada.`,
      medida: final,
      filas: 1,
      codigo: ["agregar_atras(d, x)   # una escritura, y crece a veces"],
    },
    {
      texto: `Por delante cambia todo: ${ultimo(inicio, 0)} escrituras en el array y ${ultimo(inicio, 1)} en la deque. El array corre todos sus valores cada vez.`,
      predice: {
        enunciado: `Agregar ${miles(NS[0]!)} valores al inicio de un array costó ${miles(v1)} escrituras. ¿Y el doble de valores?`,
        respuesta: v2,
        opciones: [v1 * 2, v2, v1 * 8].map((x) => ({
          valor: x,
          etiqueta: miles(x),
        })),
        pista:
          "Son el doble de inserciones, y cada una corre el doble de valores.",
      },
      medida: inicio,
      filas: 2,
      codigo: [
        "agregar_frente(d, x)  # una escritura",
        "a.insertar(0, x)      # corre todo el array",
      ],
    },
    {
      texto: `Vaciar una cola por el frente: ${ultimo(vaciar, 0)} movimientos en el array y ${ultimo(vaciar, 1)} en el anillo. Con 100.000 valores serían 5000 millones contra 100.000.`,
      medida: vaciar,
      filas: 3,
      codigo: [
        "quitar_frente(d)   # inicio avanza",
        "a.borrar(0)        # corre todo el array",
      ],
    },
    {
      texto:
        "Leer la posición i no depende de cuántos haya. La deque hace una cuenta más antes de leer: dos pasos contra uno.",
      medida: leer,
      filas: 4,
      codigo: [
        "a[i]                        # lee",
        "d.datos[(d.inicio + i) mod c]   # cuenta y lee",
      ],
    },
    {
      texto: `La peor inserción suelta: el array que se duplica copió ${ultimo(peor, 0)} valores de golpe. Un anillo de tamaño fijo nunca paga más de 1. Por eso el audio y las redes lo prefieren.`,
      medida: peor,
      filas: 5,
      codigo: [
        "# vector: a veces copia todo",
        "# anillo fijo: siempre una escritura",
      ],
    },
    {
      texto: `Lo que la deque pierde: sus valores pueden estar partidos en dos trozos. Si una función pide memoria seguida, hay que reordenar los ${ultimo(contiguo, 1)} valores. Y si solo usas un extremo, un vector es más simple.`,
      medida: contiguo,
      filas: 6,
      codigo: [
        "pasar_bloque(a)   # ya está seguido",
        "reordenar(d)      # hay que copiar antes",
      ],
    },
  ];
  return { pasos, tabla: TABLA };
}
