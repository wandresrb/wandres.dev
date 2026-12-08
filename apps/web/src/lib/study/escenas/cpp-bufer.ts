import type { Ficha, FotoFichas } from "./cpp-fichas";
import { Grabador, type PasoTraza } from "./cpp-traza";

export type Instr =
  | { tipo: "w"; v: string }
  | { tipo: "r"; v: string; r: string }
  | { tipo: "valla" };

export class Nucleos {
  mem: Record<string, number> = { x: 0, y: 0 };
  buf: [string[], string[]] = [[], []];
  pc: [number, number] = [0, 0];
  r: Record<string, number> = {};
  private ultimo: string | undefined;

  constructor(
    readonly programas: readonly [readonly Instr[], readonly Instr[]],
  ) {}

  impedido(n: 0 | 1) {
    const i = this.programas[n][this.pc[n]];
    if (!i) return "terminó";
    if (i.tipo === "valla" && this.buf[n].length)
      return "espera a que su búfer se vacíe";
    return undefined;
  }

  avanza(n: 0 | 1) {
    const i = this.programas[n][this.pc[n]]!;
    this.pc[n] += 1;
    this.ultimo = `n${n}`;
    if (i.tipo === "w") {
      this.buf[n].push(i.v);
      return `El núcleo ${n} deja \`${i.v} = 1\` en su búfer y sigue. La memoria no cambió.`;
    }
    if (i.tipo === "valla")
      return `La valla de \`seq_cst\` pasa: el búfer del núcleo ${n} está vacío.`;
    const propio = this.buf[n].includes(i.v);
    this.r[i.r] = propio ? 1 : this.mem[i.v]!;
    return `El núcleo ${n} lee \`${i.v}\`: ${this.r[i.r]}.`;
  }

  vacia(n: 0 | 1) {
    const v = this.buf[n].shift()!;
    this.mem[v] = 1;
    this.ultimo = "mem";
    return `El búfer del núcleo ${n} escribe \`${v} = 1\` en memoria.`;
  }

  movimientos() {
    const l: string[] = [];
    for (const n of [0, 1] as const) {
      if (!this.impedido(n)) l.push(`a${n}`);
      if (this.buf[n].length) l.push(`v${n}`);
    }
    return l;
  }

  aplicar(m: string) {
    const n = Number(m[1]) as 0 | 1;
    return m[0] === "a" ? this.avanza(n) : this.vacia(n);
  }

  private nucleo(n: 0 | 1): FotoFichas["zonas"][number] {
    const texto = (i: Instr) =>
      i.tipo === "w"
        ? `${i.v} = 1`
        : i.tipo === "r"
          ? `${i.r} = ${i.v}`
          : "valla";
    const lineas = this.programas[n].map(
      (i, k) =>
        `${k < this.pc[n] ? "✓" : k === this.pc[n] ? "▶" : " "} ${texto(i)}`,
    );
    const r = this.programas[n].flatMap((i) => (i.tipo === "r" ? [i.r] : []));
    const fichas: Ficha[] = [
      {
        id: `prog${n}`,
        titulo: `hilo ${n + 1}`,
        lineas,
        estado: this.ultimo === `n${n}` ? "nueva" : "base",
        etiqueta: r.map((x) => `${x} = ${this.r[x] ?? "?"}`).join(", "),
      },
      {
        id: `buf${n}`,
        titulo: "búfer de escritura",
        lineas: this.buf[n].length
          ? this.buf[n].map((v) => `${v} = 1`)
          : ["vacío"],
        ...(this.buf[n].length && { estado: "gana" as const }),
      },
    ];
    return { id: `n${n}`, titulo: `núcleo ${n}`, fichas };
  }

  foto = (): FotoFichas => ({
    zonas: [
      this.nucleo(0),
      {
        id: "mem",
        titulo: "memoria",
        fichas: ["x", "y"].map((v) => ({
          id: `mem-${v}`,
          titulo: `${v} = ${this.mem[v]}`,
          ...(this.ultimo === "mem" && { estado: "nueva" as const }),
        })),
      },
      this.nucleo(1),
    ],
  });
}

const SB: [Instr[], Instr[]] = [
  [
    { tipo: "w", v: "x" },
    { tipo: "r", v: "y", r: "r1" },
  ],
  [
    { tipo: "w", v: "y" },
    { tipo: "r", v: "x", r: "r2" },
  ],
];

const SB_VALLA: [Instr[], Instr[]] = [
  [{ tipo: "w", v: "x" }, { tipo: "valla" }, { tipo: "r", v: "y", r: "r1" }],
  [{ tipo: "w", v: "y" }, { tipo: "valla" }, { tipo: "r", v: "x", r: "r2" }],
];

export const nucleos = (valla = false) => new Nucleos(valla ? SB_VALLA : SB);

export const CODIGO_BUFER = [
  "// hilo 1",
  "x = 1;",
  "r1 = y;",
  "// hilo 2",
  "y = 1;",
  "r2 = x;",
];

export function alcanzables(valla = false) {
  const salida = new Set<string>();
  const correr = (orden: readonly string[]) => {
    const m = nucleos(valla);
    for (const x of orden) m.aplicar(x);
    return m;
  };
  const visitar = (orden: readonly string[]) => {
    const m = correr(orden);
    const l = m.movimientos();
    if (!l.length) salida.add(`r1=${m.r.r1}, r2=${m.r.r2}`);
    for (const x of l) visitar([...orden, x]);
  };
  visitar([]);
  return salida;
}

export type PasoNucleos = PasoTraza<FotoFichas>;

function guion(valla: boolean, orden: readonly string[]): PasoNucleos[] {
  const m = nucleos(valla);
  const g = new Grabador<FotoFichas>(m.foto);
  for (const x of orden) {
    const linea = x === "a0" ? 1 : 4;
    g.paso(linea, () => m.aplicar(x));
  }
  for (const p of g.pasos) p.codigo = CODIGO_BUFER;
  return g.pasos;
}

export const CAPITULOS_BUFER = {
  dos: (): PasoNucleos[] => {
    const m = nucleos();
    const g = new Grabador<FotoFichas>(m.foto);
    g.paso(1, () => m.aplicar("a0"));
    g.paso(4, () => m.aplicar("a1"));
    g.pregunta(2, {
      pregunta:
        "Los dos escribieron, y las escrituras siguen en los búferes. ¿Qué lee hilo 1 en `y`?",
      opciones: [
        { id: "0", texto: "0" },
        { id: "1", texto: "1" },
      ],
      respuesta: () => String(m.r.r1),
      pista:
        "Una lectura mira la memoria, y un búfer ajeno no se ve desde otro núcleo.",
      acierto: "Lee.",
    });
    g.paso(2, () => m.aplicar("a0"));
    g.paso(5, () => m.aplicar("a1"));
    g.paso(
      5,
      () => m.aplicar("v0"),
      "Los búferes se vacían después. Ya es tarde: los dos leyeron el valor viejo.",
    );
    g.paso(
      5,
      () => m.aplicar("v1"),
      "Alguien escribió primero, y ninguno lo vio. Es el modelo de x86; ARM permite aún más.",
    );
    for (const p of g.pasos) p.codigo = CODIGO_BUFER;
    return g.pasos;
  },
  valla: () => guion(true, ["a0", "a1", "v0", "v1", "a0", "a1", "a0", "a1"]),
};

export type CapituloBufer = keyof typeof CAPITULOS_BUFER;

export function logrosBufer(m: Nucleos) {
  if (m.movimientos().length) return [];
  const { r1, r2 } = m.r;
  return r1 === 0 && r2 === 0
    ? ["viejos"]
    : r1 === 1 && r2 === 1
      ? ["nuevos"]
      : ["uno"];
}
