import {
  medio,
  primera,
  type Casilla,
  type LineaCodigo,
  type PasoCinta,
  type Tono,
} from "./busqueda-en-orden";
import { costoOrdenar, type PasoMedida } from "./busqueda-costo";
import {
  azar,
  barajar,
  mil,
  type Medida,
  type Pregunta,
} from "./busqueda-tipos";

export interface Hecho {
  pos: number;
  comparaciones: number;
  movidos: number;
}

export class ArrayOrdenado {
  private readonly a: Int32Array;
  n = 0;

  constructor(capacidad: number, iniciales: readonly number[] = []) {
    this.a = new Int32Array(capacidad);
    this.a.set(iniciales);
    this.n = iniciales.length;
  }

  valores() {
    return this.a.subarray(0, this.n);
  }

  primera(x: number) {
    let lo = 0;
    let hi = this.n;
    let comparaciones = 0;
    while (lo < hi) {
      const mid = medio(lo, hi);
      comparaciones++;
      if (this.a[mid]! < x) lo = mid + 1;
      else hi = mid;
    }
    return { pos: lo, comparaciones };
  }

  insertar(x: number): Hecho {
    const { pos, comparaciones } = this.primera(x);
    const movidos = this.n - pos;
    this.a.copyWithin(pos + 1, pos, this.n);
    this.a[pos] = x;
    this.n++;
    return { pos, comparaciones, movidos };
  }

  borrar(x: number): Hecho | undefined {
    const { pos, comparaciones } = this.primera(x);
    if (pos >= this.n || this.a[pos] !== x) return undefined;
    const movidos = this.n - pos - 1;
    this.a.copyWithin(pos, pos + 1, this.n);
    this.n--;
    return { pos, comparaciones, movidos };
  }
}

export interface FilaBitacora {
  op: string;
  comparaciones: number;
  movidos: number;
}

export interface PasoDic extends PasoCinta {
  bitacora: readonly FilaBitacora[];
}

const CODIGO_INSERTAR: readonly LineaCodigo[] = [
  { texto: "función insertar(a, x):" },
  {
    texto: "    i ← primera(a, x)        # O(log n)",
    fases: ["mid", "sube", "baja"],
  },
  { texto: "    correr a[i…] un lugar    # O(n)", fases: ["hueco"] },
  { texto: "    a[i] ← x", fases: ["escribe"] },
];

const CODIGO_BORRAR: readonly LineaCodigo[] = [
  { texto: "función borrar(a, x):" },
  {
    texto: "    i ← primera(a, x)        # O(log n)",
    fases: ["mid", "sube", "baja"],
  },
  { texto: "    correr a[i + 1…] atrás   # O(n)", fases: ["hueco", "escribe"] },
];

export class DiccionarioNarrado {
  private fichas: Casilla[];
  private proximo = 0;
  bitacora: FilaBitacora[] = [];

  constructor(
    readonly capacidad: number,
    iniciales: readonly number[],
  ) {
    this.fichas = iniciales.map((v) => this.nueva(v));
  }

  private nueva(valor: number): Casilla {
    return { id: `f${this.proximo++}`, valor };
  }

  ranuras(hueco?: number): (Casilla | null)[] {
    const r: (Casilla | null)[] = [...this.fichas];
    if (hueco !== undefined) r.splice(hueco, 0, null);
    while (r.length < this.capacidad) r.push(null);
    return r;
  }

  get n() {
    return this.fichas.length;
  }

  private buscarLugar(
    x: number,
    codigo: readonly LineaCodigo[],
    breve = false,
  ) {
    const valores = this.fichas.map((f) => f.valor);
    const t = primera((i) => valores[i], valores.length, x);
    const base = {
      casillas: this.ranuras(),
      x,
      codigo,
      movidos: 0,
      bitacora: this.bitacora,
    };
    const pasos: PasoDic[] = [];
    t.vueltas.forEach((v, k) => {
      const comun = { ...base, vueltas: k + 1, comparaciones: k + 1 };
      if (!breve)
        pasos.push({
          ...comun,
          fase: "mid",
          lo: v.lo,
          hi: v.hi,
          mid: v.mid,
          texto: `Encontrar el sitio: a[${v.mid}] vale ${v.valor}.`,
        });
      pasos.push({
        ...comun,
        fase: v.desenlace === "sube" ? "sube" : "baja",
        lo: v.nuevoLo,
        hi: v.nuevoHi,
        mid: v.mid,
        texto:
          v.desenlace === "sube"
            ? `${v.valor} es menor que ${x}: el sitio está a la derecha.`
            : `${v.valor} no es menor que ${x}: el sitio está aquí o a la izquierda.`,
      });
    });
    return { pasos, pos: t.indice!, comparaciones: t.vueltas.length };
  }

  insertar(x: number, predice?: Pregunta, breve = false): PasoDic[] {
    if (this.n >= this.capacidad) return [];
    const { pasos, pos, comparaciones } = this.buscarLugar(
      x,
      CODIGO_INSERTAR,
      breve,
    );
    const movidos = this.n - pos;
    const base = {
      x,
      codigo: CODIGO_INSERTAR,
      vueltas: comparaciones,
      comparaciones,
    };
    const hueco: PasoDic = {
      ...base,
      fase: "hueco",
      casillas: this.ranuras(pos),
      movidos,
      bitacora: this.bitacora,
      ...(predice ? { predice } : {}),
      texto:
        movidos === 0
          ? `El sitio es el final: no hay nada detrás, y no se mueve ningún valor.`
          : `Sitio encontrado: posición ${pos}, en ${comparaciones} ${comparaciones === 1 ? "comparación" : "comparaciones"}. Ahora lo caro: ${movidos} ${movidos === 1 ? "valor se corre" : "valores se corren"} un lugar para abrir el hueco.`,
    };
    this.fichas.splice(pos, 0, this.nueva(x));
    this.bitacora = [
      ...this.bitacora,
      { op: `insertar ${x}`, comparaciones, movidos },
    ];
    return [
      ...pasos,
      hueco,
      {
        ...base,
        fase: "escribe",
        casillas: this.ranuras(),
        movidos,
        bitacora: this.bitacora,
        tonos: { [pos]: "hallado" },
        texto: `${x} entra en su sitio y el orden sigue intacto.`,
      },
    ];
  }

  borrar(x: number, breve = false): PasoDic[] {
    const { pasos, pos, comparaciones } = this.buscarLugar(
      x,
      CODIGO_BORRAR,
      breve,
    );
    const base = {
      x,
      codigo: CODIGO_BORRAR,
      vueltas: comparaciones,
      comparaciones,
    };
    if (this.fichas[pos]?.valor !== x)
      return [
        ...pasos,
        {
          ...base,
          fase: "nada",
          casillas: this.ranuras(),
          movidos: 0,
          bitacora: this.bitacora,
          texto: `${x} no está: no hay nada que borrar.`,
        },
      ];
    const movidos = this.n - pos - 1;
    const antes: PasoDic = {
      ...base,
      fase: "hueco",
      casillas: this.ranuras(),
      movidos: 0,
      bitacora: this.bitacora,
      tonos: { [pos]: "error" },
      texto: `${x} está en la posición ${pos}. Al quitarlo queda un hueco, y un array no admite huecos.`,
    };
    this.fichas.splice(pos, 1);
    this.bitacora = [
      ...this.bitacora,
      { op: `borrar ${x}`, comparaciones, movidos },
    ];
    return [
      ...pasos,
      antes,
      {
        ...base,
        fase: "escribe",
        casillas: this.ranuras(),
        movidos,
        bitacora: this.bitacora,
        texto: `Los ${movidos} valores de detrás se corren para cerrarlo. Igual que insertar: encontrar es barato y mover no.`,
      },
    ];
  }

  buscar(x: number): PasoDic[] {
    const { pasos, pos, comparaciones } = this.buscarLugar(x, CODIGO_INSERTAR);
    const esta = this.fichas[pos]?.valor === x;
    return [
      ...pasos,
      {
        x,
        codigo: CODIGO_INSERTAR,
        vueltas: comparaciones,
        comparaciones,
        movidos: 0,
        fase: "fin",
        casillas: this.ranuras(),
        lo: pos,
        hi: pos,
        bitacora: this.bitacora,
        tonos: esta ? { [pos]: "hallado" } : {},
        texto: esta
          ? `${x} está en la posición ${pos}: ${comparaciones} comparaciones y nada se movió.`
          : `${x} no está. Si lo insertaras, iría en la posición ${pos}.`,
      },
    ];
  }

  inicio(texto: string): PasoDic {
    return {
      fase: "inicio",
      casillas: this.ranuras(),
      vueltas: 0,
      comparaciones: 0,
      movidos: 0,
      bitacora: this.bitacora,
      codigo: CODIGO_INSERTAR,
      texto,
    };
  }
}

export function guionInsertar(): PasoDic[] {
  const d = new DiccionarioNarrado(8, [3, 8, 15, 22]);
  const inicio = d.inicio(
    "Un diccionario guarda claves y sabe hacer tres cosas: guardar una, buscarla y borrarla. Esta forma las mantiene en un array ordenado. Vas a contar dos trabajos por separado.",
  );
  return [
    inicio,
    ...d.insertar(10),
    ...d.insertar(
      1,
      {
        enunciado: "1 va al principio. ¿Cuántos valores deben correrse?",
        respuesta: 5,
        opciones: [
          { valor: 0, etiqueta: "Ninguno" },
          { valor: 1, etiqueta: "Uno" },
          { valor: 5, etiqueta: "Los cinco" },
        ],
        pista: "Todos los que estén detrás del sitio deben dejar espacio.",
      },
      true,
    ),
    ...d.insertar(30, undefined, true),
    ...d.borrar(8, true),
  ];
}

const CODIGO_RANGO: readonly LineaCodigo[] = [
  { texto: "función rango(a, desde, hasta):" },
  { texto: "    i ← primera(a, desde)", fases: ["mid", "sube", "baja"] },
  { texto: "    mientras i < n y a[i] ≤ hasta:", fases: ["lee"] },
  { texto: "        entregar a[i]", fases: ["lee"] },
  { texto: "        i ← i + 1", fases: ["lee"] },
];

export function guionRango(): PasoDic[] {
  const valores = [3, 8, 10, 12, 15, 18, 20, 22, 31, 40, 57];
  const d = new DiccionarioNarrado(valores.length, valores);
  const desde = 10;
  const hasta = 20;
  const t = primera((i) => valores[i], valores.length, desde);
  const base = {
    casillas: d.ranuras(),
    x: desde,
    codigo: CODIGO_RANGO,
    movidos: 0,
    bitacora: [],
  };
  const pasos: PasoDic[] = [
    {
      ...base,
      fase: "inicio",
      lo: 0,
      hi: valores.length,
      vueltas: 0,
      comparaciones: 0,
      texto: `Como las claves están en orden, recorrer el array ya las da ordenadas. Y hay un regalo: «todas las claves entre ${desde} y ${hasta}». En una tabla hash tendrías que mirarlas todas.`,
    },
  ];
  t.vueltas.forEach((v, k) =>
    pasos.push({
      ...base,
      fase: v.desenlace === "sube" ? "sube" : "baja",
      lo: v.nuevoLo,
      hi: v.nuevoHi,
      mid: v.mid,
      vueltas: k + 1,
      comparaciones: k + 1,
      texto: `Primero, ¿dónde empieza el rango? a[${v.mid}] vale ${v.valor}.`,
    }),
  );
  const tonos: Record<number, Tono> = {};
  let i = t.indice!;
  let comparaciones = t.vueltas.length;
  const fin = () => ({
    ...base,
    fase: "lee" as const,
    tonos: { ...tonos },
    vueltas: t.vueltas.length,
    comparaciones,
  });
  for (; i < valores.length && valores[i]! <= hasta; i++) {
    tonos[i] = "marcada";
    comparaciones++;
    pasos.push({
      ...fin(),
      lo: i,
      hi: i + 1,
      texto: `a[${i}] = ${valores[i]}, dentro del rango. A partir de aquí solo se camina.`,
    });
  }
  comparaciones++;
  pasos.push({
    ...fin(),
    fase: "fin",
    lo: t.indice!,
    hi: i,
    texto: `a[${i}] = ${valores[i]} se pasa de ${hasta}: fin. Las ${i - t.indice!} claves salieron de una búsqueda más un paseo corto, sin mirar el resto.`,
  });
  return pasos;
}

export function medirInserciones(n: number, veces = 1000) {
  const a = new ArrayOrdenado(
    n + veces,
    Array.from({ length: n }, (_, i) => i * 2),
  );
  const r = azar(11);
  let comparaciones = 0;
  let movidos = 0;
  for (let k = 0; k < veces; k++) {
    const h = a.insertar(Math.floor(r() * n * 2));
    comparaciones += h.comparaciones;
    movidos += h.movidos;
  }
  return { comparaciones: comparaciones / veces, movidos: movidos / veces };
}

const TAMANOS = [1000, 2000, 4000, 8000, 16_000, 32_000];

export function guionMedido(): PasoMedida[] {
  const medidas = TAMANOS.map((n) => medirInserciones(n));
  const redondo = (v: number) => Math.round(v * 10) / 10;
  const medida = (hasta: number): Medida => ({
    forma: "linea",
    eje: TAMANOS.map(mil),
    ejeNombre: "claves en el array",
    series: [
      {
        nombre: "Valores movidos",
        valores: medidas.map((m) => redondo(m.movidos)),
        foco: true,
      },
      {
        nombre: "Comparaciones",
        valores: medidas.map((m) => redondo(m.comparaciones)),
      },
    ],
    hasta,
  });
  const dato = (k: number) => [
    { nombre: "claves", valor: mil(TAMANOS[k]!) },
    {
      nombre: "compara",
      valor: String(redondo(medidas[k]!.comparaciones)).replace(".", ","),
    },
    {
      nombre: "mueve",
      valor: mil(Math.round(medidas[k]!.movidos)),
      activa: true,
    },
  ];
  const codigo = CODIGO_INSERTAR.map(({ texto }) => ({ texto }));
  const ultimo = TAMANOS.length - 1;
  return [
    {
      medida: medida(1),
      datos: dato(0),
      codigo,
      texto: `Medido: 1000 altas al azar en un array real con ${mil(TAMANOS[0]!)} claves. De media, cada alta compara ${String(redondo(medidas[0]!.comparaciones)).replace(".", ",")} veces y mueve ${mil(Math.round(medidas[0]!.movidos))} valores.`,
    },
    {
      medida: medida(TAMANOS.length),
      datos: dato(ultimo),
      codigo,
      predice: {
        enunciado: "el array crece 32 veces. ¿Qué crece con él?",
        respuesta: "mover",
        opciones: [
          { valor: "comparar", etiqueta: "Lo que compara" },
          { valor: "mover", etiqueta: "Lo que mueve" },
          { valor: "ambos", etiqueta: "Los dos por igual" },
        ],
        pista: "Encontrar parte por la mitad. Mover corre medio array.",
      },
      texto:
        "Lo caro no es encontrar el sitio, sino hacerlo. Buscar es O(log n), e insertar y borrar son O(n) por el desplazamiento. Borrar se mide igual.",
    },
  ];
}

export function medirCatalogo(n: number) {
  let sumaLineal = 0;
  for (let k = 0; k < n; k++) sumaLineal += k + 1;
  let peorBinaria = 0;
  const a = new ArrayOrdenado(
    n,
    Array.from({ length: n }, (_, i) => i * 2),
  );
  for (let x = -1; x < n * 2; x++)
    peorBinaria = Math.max(peorBinaria, a.primera(x).comparaciones);
  let sumaMovidos = 0;
  for (let pos = 0; pos <= n; pos++) sumaMovidos += n - pos;
  return {
    buscarSinOrden: sumaLineal / n,
    buscarOrdenado: peorBinaria,
    altaSinOrden: 1,
    altaOrdenado: sumaMovidos / (n + 1),
  };
}

export type Catalogo = ReturnType<typeof medirCatalogo>;

export function costoPerfil(consultas: number, altas: number, c: Catalogo) {
  const fila = (buscar: number, alta: number) => ({
    consultas: consultas * buscar,
    altas: altas * alta,
    total: consultas * buscar + altas * alta,
  });
  return {
    sinOrden: fila(c.buscarSinOrden, c.altaSinOrden),
    ordenado: fila(c.buscarOrdenado, c.altaOrdenado),
  };
}

export const CATALOGO = 1000;

export interface Perfil {
  consultas: number;
  altas: number;
}

export function medidaPerfil(p: Perfil, c: Catalogo): Medida {
  const r = costoPerfil(p.consultas, p.altas, c);
  return {
    forma: "barras",
    eje: ["Sin ordenar", "Ordenado"],
    ejeNombre: "array del catálogo",
    series: [
      {
        nombre: "Pasos al día",
        valores: [r.sinOrden.total, r.ordenado.total],
        foco: true,
      },
    ],
  };
}

export function tablaPerfil(p: Perfil, c: Catalogo) {
  const r = costoPerfil(p.consultas, p.altas, c);
  return {
    columnas: ["", "Sin ordenar", "Ordenado"],
    filas: [
      ["consultas", mil(r.sinOrden.consultas), mil(r.ordenado.consultas)],
      ["altas", mil(r.sinOrden.altas), mil(r.ordenado.altas)],
      ["total", mil(r.sinOrden.total), mil(r.ordenado.total)],
    ],
  };
}

export function guionPerfil(): (PasoMedida & { perfil: Perfil })[] {
  const c = medirCatalogo(CATALOGO);
  const paso = (perfil: Perfil, texto: string, predice?: Pregunta) => ({
    perfil,
    medida: medidaPerfil(perfil, c),
    tabla: tablaPerfil(perfil, c),
    datos: [
      { nombre: "consultas al día", valor: mil(perfil.consultas) },
      { nombre: "altas al día", valor: mil(perfil.altas) },
    ],
    codigo: [
      { texto: `# medido con ${mil(CATALOGO)} productos` },
      {
        texto: `sin ordenar: buscar ${mil(c.buscarSinOrden)}, alta ${c.altaSinOrden}`,
      },
      {
        texto: `ordenado:    buscar ${c.buscarOrdenado}, alta ${c.altaOrdenado}`,
      },
    ],
    texto,
    ...(predice ? { predice } : {}),
  });
  const gana = (enunciado: string, a: string, b: string, pista: string) => ({
    enunciado,
    respuesta: a,
    opciones: [
      { valor: "ordenado", etiqueta: "El ordenado" },
      { valor: "sin", etiqueta: "El sin ordenar" },
    ],
    pista: `${b} ${pista}`,
  });
  const lectora = { consultas: 1_000_000, altas: 10 };
  const altas = { consultas: 10, altas: 1_000_000 };
  const r = costoPerfil(lectora.consultas, lectora.altas, c);
  return [
    paso(
      lectora,
      `Un catálogo de ${mil(CATALOGO)} productos: un millón de consultas y 10 altas al día. El ordenado gana unas ${Math.round(r.sinOrden.total / r.ordenado.total)} veces.`,
      gana(
        "un millón de consultas y 10 altas al día. ¿Quién hace menos pasos?",
        "ordenado",
        "Casi todo son consultas:",
        "¿cuál las hace más baratas?",
      ),
    ),
    paso(
      altas,
      "La misma estructura con otro uso da la respuesta contraria: por eso se elige por frecuencias.",
      gana(
        "ahora al revés: 10 consultas y un millón de altas. ¿Quién hace menos pasos?",
        "sin",
        "Casi todo son altas:",
        "¿cuál las hace más baratas?",
      ),
    ),
    {
      ...paso(
        lectora,
        "Mueve las dos frecuencias y busca dónde cambia el ganador.",
      ),
      mueve: true,
    },
  ];
}

export function medirCarga(n: number) {
  const datos = barajar(n, 7);
  const a = new ArrayOrdenado(n);
  let enOrden = 0;
  for (const x of datos) {
    const h = a.insertar(x);
    enOrden += h.comparaciones + h.movidos;
  }
  return { alFinal: n + costoOrdenar(n), enOrden };
}

const CARGAS = [1000, 2000, 4000, 8000, 16_000];

export function guionCarga(): PasoMedida[] {
  const medidas = CARGAS.map(medirCarga);
  const eje = CARGAS.map(mil);
  const medida = (conB: boolean): Medida => ({
    forma: "linea",
    eje,
    ejeNombre: "valores cargados",
    series: [
      {
        nombre: "A: agregar y ordenar",
        valores: medidas.map((m) => m.alFinal),
      },
      ...(conB
        ? [
            {
              nombre: "B: insertar en orden",
              valores: medidas.map((m) => m.enOrden),
              foco: true,
            },
          ]
        : []),
    ],
  });
  const codigo = (activa: "a" | "b" | undefined) => [
    { texto: "# A: carga y ordena una vez", activa: activa === "a" },
    { texto: "para cada x en datos:", activa: activa === "a" },
    { texto: "    agregar(a, x)", activa: activa === "a" },
    { texto: "ordenar(a)", activa: activa === "a" },
    { texto: "" },
    { texto: "# B: mantiene el orden siempre", activa: activa === "b" },
    { texto: "para cada x en datos:", activa: activa === "b" },
    { texto: "    insertar_en_orden(a, x)", activa: activa === "b" },
  ];
  const k = CARGAS.length - 1;
  const fila = (i: number) => [
    mil(CARGAS[i]!),
    mil(medidas[i]!.alFinal),
    mil(medidas[i]!.enOrden),
  ];
  return [
    {
      medida: medida(false),
      datos: [
        {
          nombre: "A con 16.000 valores",
          valor: `${mil(medidas[k]!.alFinal)} pasos`,
          activa: true,
        },
      ],
      codigo: codigo("a"),
      texto:
        "Dos formas de cargar los mismos datos. A los agrega y ordena una vez al final: O(n log n), medido con datos reales. Parece poco, y lo es.",
    },
    {
      medida: medida(true),
      datos: [
        { nombre: "A", valor: `${mil(medidas[k]!.alFinal)} pasos` },
        {
          nombre: "B",
          valor: `${mil(medidas[k]!.enOrden)} pasos`,
          activa: true,
        },
      ],
      codigo: codigo("b"),
      predice: {
        enunciado:
          "B mantiene todo ordenado desde el principio. ¿Qué pasa con el costo?",
        respuesta: "b",
        opciones: [
          { valor: "iguales", etiqueta: "Cuesta casi igual" },
          { valor: "a", etiqueta: "B cuesta menos" },
          { valor: "b", etiqueta: "B cuesta mucho más" },
        ],
        pista: "Cada inserción corre medio array, y son n inserciones.",
      },
      texto: `B no tiene ningún error visible, y aun así hace ${Math.round(medidas[k]!.enOrden / medidas[k]!.alFinal)} veces más trabajo: O(n²). Duplicar los datos cuadruplica el costo escondido.`,
      tabla: { columnas: ["n", "A", "B"], filas: [0, 2, k].map(fila) },
    },
    {
      medida: medida(true),
      datos: [
        {
          nombre: "B entre A",
          valor: `${Math.round(medidas[k]!.enOrden / medidas[k]!.alFinal)} veces`,
          activa: true,
        },
      ],
      codigo: codigo(undefined),
      texto:
        "Veredicto: si los datos entran de una vez, ordénalos al final. Si entran poco a poco mezclados con consultas, conviene otra estructura.",
    },
  ];
}
