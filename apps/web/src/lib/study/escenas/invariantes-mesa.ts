export interface Campo {
  nombre: string;
  celdas?: readonly string[];
  valor?: string;
}

export interface Prueba<E> {
  nombre: string;
  aplicar: (e: E) => E;
  aplica?: (e: E) => boolean;
}

export interface Banco<E> {
  crear: { nombre: string; estado: E };
  estados: readonly E[];
  mostrar: (e: E) => readonly Campo[];
}

export interface Fila {
  op: string;
  probados: number;
  vale: boolean;
  antes?: readonly Campo[] | undefined;
  despues: readonly Campo[];
}

export function revisar<E>(
  banco: Banco<E>,
  afirmacion: (e: E) => boolean,
  ops: readonly Prueba<E>[],
): Fila[] {
  const filas: Fila[] = [
    {
      op: banco.crear.nombre,
      probados: 1,
      vale: afirmacion(banco.crear.estado),
      despues: banco.mostrar(banco.crear.estado),
    },
  ];
  for (const op of ops) {
    const base = banco.estados.filter(
      (e) => afirmacion(e) && (op.aplica?.(e) ?? true),
    );
    let contra: { antes: E; despues: E } | undefined;
    for (const e of base) {
      const despues = op.aplicar(e);
      if (!afirmacion(despues)) {
        contra = { antes: e, despues };
        break;
      }
    }
    const ejemplo = contra ?? {
      antes: base.at(-1) ?? banco.crear.estado,
      despues: op.aplicar(base.at(-1) ?? banco.crear.estado),
    };
    filas.push({
      op: op.nombre,
      probados: base.length,
      vale: !contra,
      antes: banco.mostrar(ejemplo.antes),
      despues: banco.mostrar(ejemplo.despues),
    });
  }
  return filas;
}

export interface Visitas {
  visitas: number;
  historial: readonly string[];
}

const FECHAS = ["lun", "mar", "mié"];

export const bancoVisitas: Banco<Visitas> = {
  crear: { nombre: "crear", estado: { visitas: 0, historial: [] } },
  estados: [0, 1, 2, 3].flatMap((visitas) =>
    [0, 1, 2, 3].map((k) => ({ visitas, historial: FECHAS.slice(0, k) })),
  ),
  mostrar: (e) => [
    { nombre: "visitas", valor: String(e.visitas) },
    { nombre: "historial", celdas: e.historial },
  ],
};

export const opsVisitas: readonly Prueba<Visitas>[] = [
  {
    nombre: "visita(jue)",
    aplicar: (e) => ({
      visitas: e.visitas + 1,
      historial: [...e.historial, "jue"],
    }),
  },
  {
    nombre: "olvidar_la_mas_vieja()",
    aplica: (e) => e.historial.length > 0,
    aplicar: (e) => ({
      visitas: e.visitas - 1,
      historial: e.historial.slice(1),
    }),
  },
];

export const visitasCuadran = (e: Visitas) => e.visitas === e.historial.length;
export const historialVacio = (e: Visitas) => e.historial.length === 0;

export interface Caja {
  precios: readonly number[];
  total: number;
}

const LISTAS: readonly (readonly number[])[] = [
  [],
  [3],
  [8],
  [3, 8],
  [8, 15],
  [3, 8, 15],
];

export const bancoCaja: Banco<Caja> = {
  crear: { nombre: "crear", estado: { precios: [], total: 0 } },
  estados: LISTAS.flatMap((precios) =>
    [0, 3, 8, 11, 23, 26].map((total) => ({ precios, total })),
  ),
  mostrar: (e) => [
    { nombre: "precios", celdas: e.precios.map(String) },
    { nombre: "total", valor: String(e.total) },
  ],
};

export const cajaCuadra = (e: Caja) =>
  e.total === e.precios.reduce((s, p) => s + p, 0);

export type Quitar = "olvida" | "bien" | "al-reves";

const agregarCaja = (p: number): Prueba<Caja> => ({
  nombre: `agregar(${p})`,
  aplicar: (e) => ({ precios: [...e.precios, p], total: e.total + p }),
});

const quitarCaja = (forma: Quitar): Prueba<Caja> => ({
  nombre: "quitar(0)",
  aplica: (e) => e.precios.length > 0,
  aplicar: (e) => {
    const quedan = e.precios.slice(1);
    if (forma === "olvida") return { precios: quedan, total: e.total };
    if (forma === "bien")
      return { precios: quedan, total: e.total - e.precios[0]! };
    return { precios: quedan, total: e.total - (quedan[0] ?? 0) };
  },
});

export const opsCaja = (forma: Quitar) => [agregarCaja(8), quitarCaja(forma)];

export interface Vector {
  datos: readonly (number | null)[];
  longitud: number;
  capacidad: number;
}

const CAP = 3;
const vectorDe = (valores: readonly number[], longitud = valores.length) => ({
  datos: Array.from({ length: CAP }, (_, k) => valores[k] ?? null),
  longitud,
  capacidad: CAP,
});

export const bancoVector: Banco<Vector> = {
  crear: { nombre: "crear(3)", estado: vectorDe([]) },
  estados: [[], [7], [7, 4]].map((v) => vectorDe(v)),
  mostrar: (e) => [
    {
      nombre: "datos",
      celdas: e.datos.map((v, k) =>
        v === null ? (k < e.longitud ? "basura" : "·") : String(v),
      ),
    },
    { nombre: "longitud", valor: String(e.longitud).replace("-", "−") },
    { nombre: "capacidad", valor: String(e.capacidad) },
  ],
};

export const vectorSano = (e: Vector) =>
  e.longitud >= 0 &&
  e.longitud <= e.capacidad &&
  e.datos.slice(0, e.longitud).every((v) => v !== null);

export const opsVector = (arreglado: boolean): readonly Prueba<Vector>[] => [
  {
    nombre: "agregar(9)",
    aplicar: (e) => {
      const datos = [...e.datos];
      const longitud = e.longitud + 1;
      datos[arreglado ? e.longitud : longitud] = 9;
      return { ...e, datos: datos.slice(0, CAP), longitud };
    },
  },
  {
    nombre: "quitar_ultimo()",
    aplicar: (e) => {
      if (arreglado && e.longitud === 0) return e;
      const datos = [...e.datos];
      if (e.longitud > 0) datos[e.longitud - 1] = null;
      return { ...e, datos, longitud: e.longitud - 1 };
    },
  },
];

export interface Registro {
  usuarios: readonly { nombre: string; correo: string }[];
  porCorreo: Readonly<Record<string, string>>;
}

const ANA = { nombre: "ana", correo: "ana@a" };
const LEO = { nombre: "leo", correo: "leo@a" };

export const bancoRegistro: Banco<Registro> = {
  crear: { nombre: "crear", estado: { usuarios: [], porCorreo: {} } },
  estados: [
    { usuarios: [ANA], porCorreo: { "ana@a": "ana" } },
    { usuarios: [ANA, LEO], porCorreo: { "ana@a": "ana", "leo@a": "leo" } },
  ],
  mostrar: (e) => [
    {
      nombre: "usuarios",
      celdas: e.usuarios.map((u) => `${u.nombre}: ${u.correo}`),
    },
    {
      nombre: "por_correo",
      celdas: Object.entries(e.porCorreo).map(([c, n]) => `${c} → ${n}`),
    },
  ],
};

export const registroCuadra = (e: Registro) =>
  e.usuarios.every((u) => e.porCorreo[u.correo] === u.nombre) &&
  Object.keys(e.porCorreo).length === e.usuarios.length;

export const opsRegistro = (
  arreglado: boolean,
): readonly Prueba<Registro>[] => [
  {
    nombre: "registrar(sol)",
    aplicar: (e) => ({
      usuarios: [...e.usuarios, { nombre: "sol", correo: "sol@a" }],
      porCorreo: { ...e.porCorreo, "sol@a": "sol" },
    }),
  },
  {
    nombre: "cambiar_correo(ana, ana@b)",
    aplicar: (e) => {
      const usuarios = e.usuarios.map((u) =>
        u.nombre === "ana" ? { ...u, correo: "ana@b" } : u,
      );
      if (!arreglado) return { ...e, usuarios };
      const { "ana@a": _viejo, ...resto } = e.porCorreo;
      return { usuarios, porCorreo: { ...resto, "ana@b": "ana" } };
    },
  },
];
