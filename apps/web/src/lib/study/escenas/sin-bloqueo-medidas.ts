import {
  Maquina,
  generador,
  memoriaVacia,
  type Caso,
  type Instr,
} from "./sin-bloqueo";
import { programaContador, type Modo } from "./sin-bloqueo-casos";

export interface Carga {
  modo: Exclude<Modo, "suelto">;
  hilos: number;
  trabajo: number;
  rebote: number;
  espera: boolean;
  rondas: number;
  semilla: number;
}

export const CARGA: Carga = {
  modo: "cas",
  hilos: 4,
  trabajo: 0,
  rebote: 0,
  espera: false,
  rondas: 4000,
  semilla: 11,
};

function conTrabajo(
  p: ReturnType<typeof programaContador>,
  media: number,
  dado: () => number,
) {
  if (!media) return p;
  const saltar = (i: Instr): Instr => ({
    ...i,
    corre: (m, r, h) => {
      const e = i.corre(m, r, h);
      return e.salto === undefined || e.hecho
        ? e
        : { ...e, salto: e.salto + 1 };
    },
  });
  const trabajar: Instr = {
    linea: 0,
    corre: (_, r) => {
      if (r["t"] === undefined || r["t"] === null)
        r["t"] = Math.floor(dado() * 2 * media);
      if (r["t"] > 0) {
        r["t"]--;
        return { nota: "", salto: 0 };
      }
      r["t"] = null;
      return { nota: "" };
    },
  };
  return { ...p, instrs: [trabajar, ...p.instrs.map(saltar)] };
}

function casoDe(c: Carga, dado: () => number): Caso {
  const nombres = Array.from({ length: c.hilos }, (_, i) => `h${i}`);
  return {
    id: "medida",
    memoria: () => memoriaVacia({ c: 0, candado: 0 }),
    programas: nombres.map((n) => {
      const p = programaContador(n, c.modo, Number.MAX_SAFE_INTEGER, nombres);
      return conTrabajo(p, c.trabajo, dado);
    }),
    celdas: [],
  };
}

export interface Resultado {
  hechas: number;
  fallos: number;
  reintentos: number;
  peorRacha: number;
  caudal: number;
  injusticia: number;
}

export function medir(parcial: Partial<Carga>): Resultado {
  const c = { ...CARGA, ...parcial };
  const dado = generador(c.semilla);
  const m = new Maquina(casoDe(c, dado));
  const listo = m.hilos.map(() => 0);
  const orden = m.hilos.map((_, i) => i);
  let dueno = -1;
  let ocupada = 0;
  for (let t = 0; t < c.rondas; t++) {
    for (let k = orden.length - 1; k > 0; k--) {
      const j = Math.floor(dado() * (k + 1));
      [orden[k], orden[j]] = [orden[j]!, orden[k]!];
    }
    for (const h of orden) {
      if (listo[h]! > t || !m.puede(h)) continue;
      if (m.siguiente(h)?.exclusiva && dueno !== h && c.rebote) {
        if (ocupada >= t) continue;
        ocupada = t + c.rebote;
        listo[h] = ocupada;
        dueno = h;
        continue;
      }
      m.paso(h);
      if (c.espera && m.ultimo?.cas === false) {
        const tope = 2 ** Math.min(m.hilos[h]!.racha + 1, 8);
        listo[h] = t + 1 + Math.floor(dado() * tope);
      }
    }
  }
  const hechas = m.hilos.reduce((t, h) => t + h.hechas, 0);
  const fallos = m.hilos.reduce((t, h) => t + h.fallos, 0);
  const cuentas = m.hilos.map((h) => h.hechas);
  return {
    hechas,
    fallos,
    reintentos: hechas ? fallos / hechas : 0,
    peorRacha: Math.max(...m.hilos.map((h) => h.peorRacha)),
    caudal: (hechas * 1000) / c.rondas,
    injusticia: Math.max(...cuentas) - Math.min(...cuentas),
  };
}

const medidas = new Map<string, Resultado>();

export function promedio(parcial: Partial<Carga>, veces = 3): Resultado {
  const clave = JSON.stringify([parcial, veces]);
  const vista = medidas.get(clave);
  if (vista) return vista;
  const r = Array.from({ length: veces }, (_, k) =>
    medir({ ...parcial, semilla: 11 + k }),
  );
  const media = (f: (x: Resultado) => number) =>
    r.reduce((t, x) => t + f(x), 0) / veces;
  const resultado = {
    hechas: media((x) => x.hechas),
    fallos: media((x) => x.fallos),
    reintentos: media((x) => x.reintentos),
    peorRacha: Math.max(...r.map((x) => x.peorRacha)),
    caudal: media((x) => x.caudal),
    injusticia: media((x) => x.injusticia),
  };
  medidas.set(clave, resultado);
  return resultado;
}

export const HILOS = [1, 2, 4, 8, 16, 32] as const;
