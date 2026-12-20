export type Valor = number | null;

export interface Entrada {
  id: number;
  clave: string;
  valor: Valor;
}

export interface Tabla {
  id: number;
  entradas: readonly Entrada[];
}

export interface Mirada {
  sitio: "memtable" | number;
  entrada?: Entrada | undefined;
}

export interface Lectura {
  miradas: Mirada[];
  entrada?: Entrada | undefined;
  valor: Valor;
}

export interface PasoMezcla {
  i: number;
  j: number;
  nueva?: Entrada | undefined;
  vieja?: Entrada | undefined;
  sale?: Entrada | undefined;
  descartadas: readonly Entrada[];
}

const porClave = (a: Entrada, b: Entrada) =>
  a.clave < b.clave ? -1 : a.clave > b.clave ? 1 : 0;

export function mezclar(
  nueva: readonly Entrada[],
  vieja: readonly Entrada[],
  final: boolean,
) {
  const pasos: PasoMezcla[] = [];
  const salida: Entrada[] = [];
  let i = 0;
  let j = 0;
  while (i < nueva.length || j < vieja.length) {
    const n = nueva[i];
    const v = vieja[j];
    const paso: PasoMezcla = {
      i,
      j,
      nueva: n,
      vieja: v,
      descartadas: [],
    };
    const orden = !n ? 1 : !v ? -1 : porClave(n, v);
    const gana = orden <= 0 ? n! : v!;
    const pierden = orden === 0 ? [v!] : [];
    if (orden <= 0) i++;
    if (orden >= 0) j++;
    if (gana.valor === null && final) {
      paso.descartadas = [gana, ...pierden];
    } else {
      paso.sale = gana;
      paso.descartadas = pierden;
      salida.push(gana);
    }
    pasos.push(paso);
  }
  return { pasos, salida };
}

export class Lsm {
  memtable: Entrada[] = [];
  registro: Entrada[] = [];
  tablas: Tabla[] = [];
  escritas = 0;
  enDisco = 0;
  lecturas = 0;
  lapidaTemprana = false;
  private proximaEntrada = 0;
  private proximaTabla = 1;

  constructor(readonly capacidad: number) {}

  private escribir(clave: string, valor: Valor) {
    const e: Entrada = { id: this.proximaEntrada++, clave, valor };
    this.registro.push(e);
    this.escritas++;
    this.memtable = [...this.memtable.filter((x) => x.clave !== clave), e].sort(
      porClave,
    );
    return e;
  }

  get llena() {
    return this.memtable.length >= this.capacidad;
  }

  poner(clave: string, valor: number) {
    return this.escribir(clave, valor);
  }

  borrar(clave: string) {
    return this.escribir(clave, null);
  }

  volcar() {
    const t: Tabla = { id: this.proximaTabla++, entradas: this.memtable };
    this.tablas = [t, ...this.tablas];
    this.enDisco += t.entradas.length;
    this.memtable = [];
    this.registro = [];
    return t;
  }

  apagar() {
    this.memtable = [];
  }

  recuperar() {
    for (const e of this.registro)
      this.memtable = [
        ...this.memtable.filter((x) => x.clave !== e.clave),
        e,
      ].sort(porClave);
  }

  leer(clave: string): Lectura {
    const miradas: Mirada[] = [];
    const enMemoria = this.memtable.find((e) => e.clave === clave);
    miradas.push({ sitio: "memtable", entrada: enMemoria });
    if (enMemoria)
      return { miradas, entrada: enMemoria, valor: enMemoria.valor };
    for (const t of this.tablas) {
      this.lecturas++;
      const e = t.entradas.find((x) => x.clave === clave);
      miradas.push({ sitio: t.id, entrada: e });
      if (e) return { miradas, entrada: e, valor: e.valor };
    }
    return { miradas, valor: null };
  }

  compactar() {
    const [nueva, vieja, ...resto] = this.tablas;
    if (!nueva || !vieja) return undefined;
    const final = !resto.length || this.lapidaTemprana;
    const m = mezclar(nueva.entradas, vieja.entradas, final);
    const t: Tabla = { id: this.proximaTabla++, entradas: m.salida };
    this.tablas = [t, ...resto];
    this.enDisco += t.entradas.length;
    return { ...m, nueva, vieja, tabla: t };
  }

  get ocupadas() {
    return this.tablas.reduce((s, t) => s + t.entradas.length, 0);
  }

  vivas() {
    const vistas = new Map<string, Valor>();
    for (const e of [
      ...this.memtable,
      ...this.tablas.flatMap((t) => t.entradas),
    ])
      if (!vistas.has(e.clave)) vistas.set(e.clave, e.valor);
    return new Map([...vistas].filter(([, v]) => v !== null));
  }
}
