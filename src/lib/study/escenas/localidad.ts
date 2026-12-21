export const BYTES_LINEA = 64;
export const BYTES_ENTERO = 4;
export const NS_ACIERTO = 1;
export const NS_FALLO = 100;

export const LUGARES = [
  { id: "l1", nombre: "caché L1", corto: "L1", ns: 1 },
  { id: "l2", nombre: "caché L2", corto: "L2", ns: 4 },
  { id: "l3", nombre: "caché L3", corto: "L3", ns: 15 },
  { id: "ram", nombre: "memoria principal (RAM)", corto: "RAM", ns: 100 },
] as const;

export interface Config {
  bytesLinea: number;
  lineas: number;
}

export const CACHE_MEDIDA: Config = { bytesLinea: BYTES_LINEA, lineas: 32 };

export interface Lectura {
  direccion: number;
  linea: number;
  acierto: boolean;
  hueco: number;
  expulsada?: number;
}

export interface FotoCache {
  huecos: readonly (number | null)[];
  proxima?: number;
}

export class Cache {
  aciertos = 0;
  fallos = 0;
  private readonly huecos: (number | null)[];
  private readonly recientes = new Map<number, number>();
  private ultima: number | undefined;

  constructor(readonly config: Config) {
    this.huecos = Array.from({ length: config.lineas }, () => null);
  }

  leer(direccion: number): Lectura {
    const linea = Math.floor(direccion / this.config.bytesLinea);
    const hueco = this.recientes.get(linea);
    if (hueco !== undefined) {
      this.aciertos++;
      if (linea !== this.ultima) {
        this.recientes.delete(linea);
        this.recientes.set(linea, hueco);
        this.ultima = linea;
      }
      return { direccion, linea, acierto: true, hueco };
    }
    this.fallos++;
    this.ultima = linea;
    if (this.recientes.size < this.config.lineas) {
      const libre = this.recientes.size;
      this.recientes.set(linea, libre);
      this.huecos[libre] = linea;
      return { direccion, linea, acierto: false, hueco: libre };
    }
    const [expulsada, sitio] = this.recientes.entries().next().value as [
      number,
      number,
    ];
    this.recientes.delete(expulsada);
    this.recientes.set(linea, sitio);
    this.huecos[sitio] = linea;
    return { direccion, linea, acierto: false, hueco: sitio, expulsada };
  }

  foto(): FotoCache {
    const lleno = this.recientes.size === this.config.lineas;
    const proxima = lleno ? this.recientes.values().next().value : undefined;
    return {
      huecos: [...this.huecos],
      ...(proxima === undefined ? {} : { proxima }),
    };
  }
}

export const tiempoNs = (aciertos: number, fallos: number) =>
  aciertos * NS_ACIERTO + fallos * NS_FALLO;

export interface Cuenta {
  lecturas: number;
  aciertos: number;
  fallos: number;
  ns: number;
}

export function cuentaDe(aciertos: number, fallos: number): Cuenta {
  return {
    lecturas: aciertos + fallos,
    aciertos,
    fallos,
    ns: tiempoNs(aciertos, fallos),
  };
}

export function simular(
  direcciones: Iterable<number>,
  config: Config,
  cache = new Cache(config),
): Cuenta {
  const a = cache.aciertos;
  const f = cache.fallos;
  for (const d of direcciones) cache.leer(d);
  return cuentaDe(cache.aciertos - a, cache.fallos - f);
}

export function pasadas(
  direcciones: readonly number[],
  config: Config,
  veces: number,
): Cuenta[] {
  const cache = new Cache(config);
  return Array.from({ length: veces }, () =>
    simular(direcciones, config, cache),
  );
}

export function* enFila(
  n: number,
  bytes: number,
  salto = 1,
  base = 0,
): Generator<number> {
  for (let i = 0; i < n; i++) yield base + i * salto * bytes;
}

export function* porFilas(n: number, bytes: number): Generator<number> {
  for (let f = 0; f < n; f++)
    for (let c = 0; c < n; c++) yield (f * n + c) * bytes;
}

export function* porColumnas(n: number, bytes: number): Generator<number> {
  for (let c = 0; c < n; c++)
    for (let f = 0; f < n; f++) yield (f * n + c) * bytes;
}

export function barajar(n: number, semilla: number): number[] {
  const orden = Array.from({ length: n }, (_, i) => i);
  let s = semilla >>> 0;
  const azar = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [orden[i], orden[j]] = [orden[j]!, orden[i]!];
  }
  return orden;
}

export function nodosDispersos(
  n: number,
  semilla: number,
  lineasDeMemoria = n * 2,
  bytesLinea = BYTES_LINEA,
): number[] {
  return barajar(lineasDeMemoria, semilla)
    .slice(0, n)
    .map((l) => l * bytesLinea);
}

export const lineasDe = (n: number, bytes: number, bytesLinea = BYTES_LINEA) =>
  Math.ceil((n * bytes) / bytesLinea);

export const fallosRecorriendo = (n: number, bytes: number) =>
  lineasDe(n, bytes);

export const fallosDeMatrizGrande = () => ({
  filas: lineasDe(1_000_000, 8),
  columnas: 1_000_000,
  lecturas: 1_000_000,
});

export interface Insercion {
  valores: number[];
  llegar: Cuenta;
  sitio: Cuenta;
  ns: number;
}

function valoresAlAzar(n: number, semilla: number) {
  return barajar(n * 4, semilla).slice(0, n);
}

function tocarValor(cache: Cache, direccion: number, bytes: number) {
  const primera = Math.floor(direccion / BYTES_LINEA);
  const ultima = Math.floor((direccion + bytes - 1) / BYTES_LINEA);
  for (let l = primera; l <= ultima; l++) cache.leer(l * BYTES_LINEA);
}

export function insertarEnOrden(
  estructura: "lista" | "vector",
  n: number,
  bytesValor: number,
  config: Config,
  semilla = 11,
): Insercion {
  const cache = new Cache(config);
  const valores = valoresAlAzar(n, semilla);
  const llegar = { a: 0, f: 0 };
  const sitio = { a: 0, f: 0 };
  const medir = (donde: { a: number; f: number }, hacer: () => void) => {
    const a = cache.aciertos;
    const f = cache.fallos;
    hacer();
    donde.a += cache.aciertos - a;
    donde.f += cache.fallos - f;
  };

  let final: number[];
  if (estructura === "vector") {
    const v: number[] = [];
    for (const valor of valores) {
      let i = 0;
      medir(llegar, () => {
        while (i < v.length) {
          cache.leer(i * bytesValor);
          if (v[i]! >= valor) break;
          i++;
        }
      });
      medir(sitio, () => {
        for (let j = v.length; j > i; j--) {
          tocarValor(cache, (j - 1) * bytesValor, bytesValor);
          tocarValor(cache, j * bytesValor, bytesValor);
          v[j] = v[j - 1]!;
        }
        tocarValor(cache, i * bytesValor, bytesValor);
        v[i] = valor;
      });
    }
    final = v;
  } else {
    const zancada = Math.ceil(bytesValor / BYTES_LINEA) * BYTES_LINEA;
    const sitios = barajar(n * 2, semilla + 1).map((k) => k * zancada);
    const nodos: { valor: number; dir: number; sig: number }[] = [];
    let cabeza = -1;
    valores.forEach((valor, k) => {
      const dir = sitios[k]!;
      let previo = -1;
      let actual = cabeza;
      medir(llegar, () => {
        while (actual !== -1) {
          cache.leer(nodos[actual]!.dir);
          if (nodos[actual]!.valor >= valor) break;
          previo = actual;
          actual = nodos[actual]!.sig;
        }
      });
      medir(sitio, () => {
        tocarValor(cache, dir, bytesValor);
        nodos.push({ valor, dir, sig: actual });
        if (previo === -1) cabeza = k;
        else {
          cache.leer(nodos[previo]!.dir);
          nodos[previo]!.sig = k;
        }
      });
    });
    final = [];
    for (let i = cabeza; i !== -1; i = nodos[i]!.sig)
      final.push(nodos[i]!.valor);
  }
  const cuentaLlegar = cuentaDe(llegar.a, llegar.f);
  const cuentaSitio = cuentaDe(sitio.a, sitio.f);
  return {
    valores: final,
    llegar: cuentaLlegar,
    sitio: cuentaSitio,
    ns: cuentaLlegar.ns + cuentaSitio.ns,
  };
}
