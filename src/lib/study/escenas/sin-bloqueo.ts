export type Dir = number;
export type Valor = number | null;
export type Regs = Record<string, Valor>;

export interface Nodo {
  dir: Dir;
  valor: number;
  sig: Dir | null;
  libre: boolean;
}

export interface Memoria {
  celdas: Record<string, Valor>;
  nodos: Record<number, Nodo>;
  libres: Dir[];
  apartados: Dir[];
  proxima: Dir;
  historia: Valor[];
  dentro: Record<string, boolean>;
  usoLiberado: number;
  salidas: Record<string, number[]>;
}

export interface Vuelo {
  de: string;
  a: string;
  texto: string;
}

export interface Efecto {
  nota: string;
  salto?: number | undefined;
  fin?: boolean | undefined;
  cas?: boolean | undefined;
  hecho?: boolean | undefined;
  lee?: boolean | undefined;
  vuelo?: Vuelo | undefined;
}

export interface Instr {
  linea: number;
  exclusiva?: boolean | undefined;
  bloqueo?: ((m: Memoria, r: Regs) => string | undefined) | undefined;
  corre: (m: Memoria, r: Regs, hilo: string) => Efecto;
}

export interface Programa {
  hilo: string;
  titulo: string;
  codigo: readonly string[];
  instrs: readonly Instr[];
  regs: readonly string[];
  punteros?: readonly string[] | undefined;
  iniciales?: Regs | undefined;
}

export interface Caso {
  id: string;
  memoria: () => Memoria;
  programas: readonly Programa[];
  celdas: readonly string[];
  conPila?: boolean | undefined;
  anillo?: number | undefined;
}

export interface EstadoHilo {
  pc: number;
  regs: Regs;
  fin: boolean;
  exitos: number;
  fallos: number;
  hechas: number;
  racha: number;
  peorRacha: number;
}

export interface Ultimo {
  hilo: number;
  linea: number;
  nota: string;
  cas?: boolean | undefined;
  vuelo?: Vuelo | undefined;
}

export function memoriaVacia(celdas: Record<string, Valor>): Memoria {
  return {
    celdas,
    nodos: {},
    libres: [],
    apartados: [],
    proxima: 100,
    historia: [],
    dentro: {},
    usoLiberado: 0,
    salidas: {},
  };
}

function copiarMemoria(m: Memoria): Memoria {
  const nodos: Record<number, Nodo> = {};
  for (const k in m.nodos) nodos[k] = { ...m.nodos[k]! };
  const salidas: Record<string, number[]> = {};
  for (const k in m.salidas) salidas[k] = [...m.salidas[k]!];
  return {
    ...m,
    celdas: { ...m.celdas },
    nodos,
    libres: [...m.libres],
    apartados: [...m.apartados],
    historia: [...m.historia],
    dentro: { ...m.dentro },
    salidas,
  };
}

export class Maquina {
  mem: Memoria;
  hilos: EstadoHilo[];
  traza = "";
  ultimo: Ultimo | undefined;
  leidoEn: number[];

  constructor(readonly caso: Caso) {
    this.mem = caso.memoria();
    this.hilos = caso.programas.map((p) => ({
      pc: 0,
      regs: { ...p.iniciales },
      fin: false,
      exitos: 0,
      fallos: 0,
      hechas: 0,
      racha: 0,
      peorRacha: 0,
    }));
    this.leidoEn = this.hilos.map(() => 0);
  }

  siguiente(i: number): Instr | undefined {
    const h = this.hilos[i]!;
    return h.fin ? undefined : this.caso.programas[i]!.instrs[h.pc];
  }

  motivo(i: number): string | undefined {
    const ins = this.siguiente(i);
    if (!ins) return "ya terminó";
    return ins.bloqueo?.(this.mem, this.hilos[i]!.regs);
  }

  puede(i: number) {
    return this.motivo(i) === undefined;
  }

  vivos() {
    return this.hilos.flatMap((_, i) => (this.puede(i) ? [i] : []));
  }

  terminado() {
    return this.hilos.every((h) => h.fin);
  }

  paso(i: number) {
    const ins = this.siguiente(i);
    if (!ins || !this.puede(i)) return false;
    const p = this.caso.programas[i]!;
    const h = this.hilos[i]!;
    const e = ins.corre(this.mem, h.regs, p.hilo);
    if (e.lee) {
      this.leidoEn[i] = this.hilos.reduce(
        (t, o, k) => (k === i ? t : t + o.exitos),
        0,
      );
    }
    if (e.cas === true) {
      h.exitos++;
      h.racha = 0;
    } else if (e.cas === false) {
      h.fallos++;
      h.racha++;
      h.peorRacha = Math.max(h.peorRacha, h.racha);
    }
    if (e.hecho) h.hechas++;
    h.pc = e.salto ?? h.pc + 1;
    if (e.fin || h.pc >= p.instrs.length) h.fin = true;
    this.traza += p.hilo;
    this.ultimo = {
      hilo: i,
      linea: ins.linea,
      nota: e.nota,
      cas: e.cas,
      vuelo: e.vuelo,
    };
    return true;
  }

  copia() {
    const c = new Maquina(this.caso);
    c.mem = copiarMemoria(this.mem);
    c.hilos = this.hilos.map((h) => ({ ...h, regs: { ...h.regs } }));
    c.traza = this.traza;
    c.ultimo = this.ultimo;
    c.leidoEn = [...this.leidoEn];
    return c;
  }
}

export function reproducir(caso: Caso, traza: string) {
  const m = new Maquina(caso);
  const indice = new Map(caso.programas.map((p, i) => [p.hilo, i]));
  for (const letra of traza) m.paso(indice.get(letra) ?? 0);
  return m;
}

export function cadena(m: Memoria) {
  const vistos: Dir[] = [];
  let d = m.celdas["cabeza"] ?? null;
  while (d !== null && !vistos.includes(d) && m.nodos[d]) {
    vistos.push(d);
    d = m.nodos[d]!.sig;
  }
  return vistos;
}

export interface Hoja {
  traza: string;
  veredicto: string;
}

export function enumerar(caso: Caso, juzgar: (m: Maquina) => string) {
  const hojas: Hoja[] = [];
  const ir = (m: Maquina) => {
    const vivos = m.vivos();
    if (!vivos.length) {
      hojas.push({ traza: m.traza, veredicto: juzgar(m) });
      return;
    }
    for (const i of vivos) {
      const n = m.copia();
      n.paso(i);
      ir(n);
    }
  };
  ir(new Maquina(caso));
  return hojas;
}

export function contar(caso: Caso, juzgar: (m: Maquina) => string) {
  const memo = new Map<string, Record<string, number>>();
  const ir = (m: Maquina): Record<string, number> => {
    const clave = JSON.stringify([m.hilos, m.mem]);
    const visto = memo.get(clave);
    if (visto) return visto;
    const vivos = m.vivos();
    const cuenta: Record<string, number> = {};
    if (!vivos.length) cuenta[juzgar(m)] = 1;
    for (const i of vivos) {
      const n = m.copia();
      n.paso(i);
      for (const [v, c] of Object.entries(ir(n)))
        cuenta[v] = (cuenta[v] ?? 0) + c;
    }
    memo.set(clave, cuenta);
    return cuenta;
  };
  return { conteo: ir(new Maquina(caso)), estados: memo.size };
}

export function buscar(caso: Caso, meta: (m: Maquina) => boolean) {
  let nivel = [new Maquina(caso)];
  while (nivel.length) {
    const otro: Maquina[] = [];
    for (const m of nivel) {
      if (meta(m)) return m.traza;
      for (const i of m.vivos()) {
        const n = m.copia();
        n.paso(i);
        otro.push(n);
      }
    }
    nivel = otro;
  }
  return undefined;
}

export function generador(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function azar(
  caso: Caso,
  juzgar: (m: Maquina) => string,
  n: number,
  semilla: number,
) {
  const dado = generador(semilla);
  const conteo: Record<string, number> = {};
  for (let k = 0; k < n; k++) {
    const m = new Maquina(caso);
    for (let vivos = m.vivos(); vivos.length; vivos = m.vivos())
      m.paso(vivos[Math.floor(dado() * vivos.length)]!);
    const v = juzgar(m);
    conteo[v] = (conteo[v] ?? 0) + 1;
  }
  return { pruebas: n, conteo };
}
