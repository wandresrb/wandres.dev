import { BYTES_LINEA, Cache } from "./localidad";

export const COSTOS = {
  ns: 0.4,
  cache: 4,
  vecino: 100,
  memoria: 200,
  enlace: 150,
  invalidar: 40,
  atomica: 20,
  ocupaEnlace: 20,
} as const;

export const CICLOS_POR_US = 2500;

export interface Config {
  nucleosPorZocalo: number;
  lineasCache: number;
  bytesPagina: number;
}

export const MAQUINA: Config = {
  nucleosPorZocalo: 4,
  lineasCache: 16,
  bytesPagina: 4096,
};

export const SERVIDOR: Config = { ...MAQUINA, nucleosPorZocalo: 64 };

export const ZOCALOS = 2;

export type Estado = "M" | "E" | "S" | "I";
export type Fuente = "cache" | "vecino" | "memoria";

export interface Acceso {
  nucleo: number;
  direccion: number;
  linea: number;
  tipo: "leer" | "escribir";
  fuente: Fuente;
  origen?: number;
  zocaloMemoria?: number;
  invalidados: readonly number[];
  cruza: boolean;
  costo: number;
  espera: number;
  inicio: number;
  fin: number;
  rebote: boolean;
}

interface Entrada {
  copias: Map<number, Estado>;
  libre: number;
  rebotes: number;
}

export class Maquina {
  readonly caches: Cache[];
  readonly relojes: number[];
  readonly nucleos: number;
  private readonly lineas = new Map<number, Entrada>();
  private readonly paginas = new Map<number, number>();
  private readonly valores = new Map<number, number>();
  private enlaceLibre = 0;

  aciertos = 0;
  fallos = 0;
  rebotes = 0;
  cruces = 0;
  locales = 0;
  remotos = 0;
  esperaEnlace = 0;
  transferencia = 0;
  hechas = 0;

  constructor(readonly config: Config) {
    this.nucleos = config.nucleosPorZocalo * ZOCALOS;
    this.caches = Array.from(
      { length: this.nucleos },
      () => new Cache({ bytesLinea: BYTES_LINEA, lineas: config.lineasCache }),
    );
    this.relojes = Array.from({ length: this.nucleos }, () => 0);
  }

  zocalo(nucleo: number) {
    return Math.floor(nucleo / this.config.nucleosPorZocalo);
  }

  zocaloDePagina(pagina: number) {
    return this.paginas.get(pagina);
  }

  colocar(pagina: number, zocalo: number) {
    this.paginas.set(pagina, zocalo);
  }

  paginasColocadas() {
    return [...this.paginas.entries()];
  }

  valor(direccion: number) {
    return this.valores.get(direccion) ?? 0;
  }

  fijar(direccion: number, valor: number) {
    this.valores.set(direccion, valor);
  }

  private entrada(linea: number) {
    let e = this.lineas.get(linea);
    if (!e) {
      e = { copias: new Map(), libre: 0, rebotes: 0 };
      this.lineas.set(linea, e);
    }
    return e;
  }

  estadoDe(nucleo: number, linea: number): Estado | null {
    const e = this.lineas.get(linea)?.copias.get(nucleo);
    if (e) return e;
    return this.caches[nucleo]!.foto().huecos.includes(linea) ? "I" : null;
  }

  copiasDe(linea: number): [number, Estado][] {
    return [...(this.lineas.get(linea)?.copias.entries() ?? [])];
  }

  rebotesDe(linea: number) {
    return this.lineas.get(linea)?.rebotes ?? 0;
  }

  lineaMasRebotada() {
    let mejor: { linea: number; rebotes: number } | undefined;
    for (const [linea, e] of this.lineas)
      if (e.rebotes && (!mejor || e.rebotes > mejor.rebotes))
        mejor = { linea, rebotes: e.rebotes };
    return mejor;
  }

  leer(nucleo: number, direccion: number) {
    return this.acceder(nucleo, direccion, "leer");
  }

  escribir(nucleo: number, direccion: number, valor?: number) {
    const a = this.acceder(nucleo, direccion, "escribir");
    if (valor !== undefined) this.valores.set(direccion, valor);
    return a;
  }

  sumar(nucleo: number, direccion: number, k = 1, atomica = false) {
    const a = this.acceder(
      nucleo,
      direccion,
      "escribir",
      atomica ? COSTOS.atomica : 0,
    );
    this.valores.set(direccion, this.valor(direccion) + k);
    return a;
  }

  pensar(nucleo: number, ciclos: number) {
    this.relojes[nucleo]! += ciclos;
  }

  private acceder(
    nucleo: number,
    direccion: number,
    tipo: "leer" | "escribir",
    extra = 0,
  ): Acceso {
    const linea = Math.floor(direccion / BYTES_LINEA);
    const entrada = this.entrada(linea);
    const mia = entrada.copias.get(nucleo);
    const lectura = this.caches[nucleo]!.leer(direccion);
    if (lectura.expulsada !== undefined) {
      this.lineas.get(lectura.expulsada)?.copias.delete(nucleo);
    }
    const escribe = tipo === "escribir";
    const base = { nucleo, direccion, linea, tipo };

    if (mia && (!escribe || mia !== "S")) {
      if (escribe) entrada.copias.set(nucleo, "M");
      this.aciertos++;
      const costo = COSTOS.cache + extra;
      const inicio = this.relojes[nucleo]!;
      this.relojes[nucleo] = inicio + costo;
      return {
        ...base,
        fuente: "cache",
        invalidados: [],
        cruza: false,
        costo,
        espera: 0,
        inicio,
        fin: inicio + costo,
        rebote: false,
      };
    }

    const zocalo = this.zocalo(nucleo);
    const otros = [...entrada.copias.keys()].filter((n) => n !== nucleo);
    let fuente: Fuente = "cache";
    let origen: number | undefined;
    let zocaloMemoria: number | undefined;
    let costo: number = COSTOS.cache;
    let cruza = false;

    if (!mia) {
      this.fallos++;
      if (otros.length) {
        origen = otros.find((n) => this.zocalo(n) === zocalo) ?? otros[0]!;
        fuente = "vecino";
        costo = COSTOS.vecino;
        cruza = this.zocalo(origen) !== zocalo;
      } else {
        const pagina = Math.floor(direccion / this.config.bytesPagina);
        zocaloMemoria = this.paginas.get(pagina) ?? zocalo;
        this.paginas.set(pagina, zocaloMemoria);
        fuente = "memoria";
        costo = COSTOS.memoria;
        cruza = zocaloMemoria !== zocalo;
        if (cruza) this.remotos++;
        else this.locales++;
      }
    } else this.aciertos++;

    const invalidados = escribe ? otros : [];
    const sueltos = invalidados.filter((n) => n !== origen);
    if (sueltos.length) {
      costo += COSTOS.invalidar;
      cruza ||= sueltos.some((n) => this.zocalo(n) !== zocalo);
    }
    if (cruza) costo += COSTOS.enlace;
    costo += extra;

    if (escribe) {
      for (const n of invalidados) entrada.copias.delete(n);
      entrada.copias.set(nucleo, "M");
    } else if (otros.length) {
      for (const n of otros) entrada.copias.set(n, "S");
      entrada.copias.set(nucleo, "S");
    } else entrada.copias.set(nucleo, "E");

    const inicio = Math.max(this.relojes[nucleo]!, entrada.libre);
    let t = inicio;
    let espera = 0;
    if (cruza) {
      const entra = Math.max(t, this.enlaceLibre);
      espera = entra - t;
      t = entra;
      this.enlaceLibre = entra + COSTOS.ocupaEnlace;
      this.cruces++;
      this.esperaEnlace += espera;
    }
    const fin = t + costo;
    entrada.libre = fin;
    this.relojes[nucleo] = fin;
    this.transferencia += fin - inicio;

    const rebote = invalidados.length > 0;
    if (rebote) {
      this.rebotes++;
      entrada.rebotes++;
    }
    return {
      ...base,
      fuente,
      ...(origen === undefined ? {} : { origen }),
      ...(zocaloMemoria === undefined ? {} : { zocaloMemoria }),
      invalidados,
      cruza,
      costo,
      espera,
      inicio,
      fin,
      rebote,
    };
  }
}

export type Op =
  | { t: "leer"; d: number }
  | { t: "escribir"; d: number }
  | { t: "sumar"; d: number; atomica?: boolean }
  | { t: "pensar"; c: number }
  | { t: "hecho" };

export function correr(
  m: Maquina,
  programas: readonly Iterator<Op>[],
  ventana = Infinity,
) {
  const vivos = new Set(programas.keys());
  while (vivos.size) {
    let n = -1;
    for (const k of vivos) if (n < 0 || m.relojes[k]! < m.relojes[n]!) n = k;
    if (m.relojes[n]! >= ventana) {
      vivos.delete(n);
      continue;
    }
    const paso = programas[n]!.next();
    if (paso.done) {
      vivos.delete(n);
      continue;
    }
    const op = paso.value;
    if (op.t === "leer") m.leer(n, op.d);
    else if (op.t === "escribir") m.escribir(n, op.d);
    else if (op.t === "sumar") m.sumar(n, op.d, 1, op.atomica);
    else if (op.t === "pensar") m.pensar(n, op.c);
    else if (m.relojes[n]! < ventana) m.hechas++;
  }
}

export function azarCon(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class TablaParticionada {
  private readonly trozos: Map<string, number>[];

  constructor(
    readonly n: number,
    private readonly hashes: Readonly<Record<string, number>>,
  ) {
    this.trozos = Array.from({ length: n }, () => new Map());
  }

  hash(clave: string) {
    return this.hashes[clave] ?? 0;
  }

  particionDe(clave: string) {
    return this.hash(clave) % this.n;
  }

  poner(clave: string, valor: number) {
    this.trozos[this.particionDe(clave)]!.set(clave, valor);
  }

  leer(clave: string) {
    return this.trozos[this.particionDe(clave)]!.get(clave);
  }

  claves(particion: number) {
    return [...this.trozos[particion]!.keys()];
  }

  tamanos() {
    return this.trozos.map((t) => t.size);
  }
}
