export interface Opcion {
  id: string;
  texto: string;
}

export interface Prediccion {
  pregunta: string;
  opciones: readonly Opcion[];
  respuesta: string;
  pista: string;
}

export type Pregunta = Omit<Prediccion, "respuesta">;

export interface PasoTraza<F> {
  texto: string;
  lineas: readonly number[];
  foto: F;
  predice?: Prediccion;
  codigo?: readonly string[];
}

export interface Fallo {
  id: string;
  titulo: string;
  norma: string;
}

export type EstadoCaja = "sin-construir" | "vivo" | "destruido" | "liberado";

export interface Caja {
  id: string;
  nombre: string;
  tipo?: string;
  valor?: string;
  estado: EstadoCaja;
  foco?: boolean;
}

export interface Marco {
  id: string;
  funcion: string;
  cajas: readonly Caja[];
  terminado?: boolean;
}

export interface Bloque {
  id: string;
  etiqueta: string;
  bytes: number;
  cajas: readonly Caja[];
  liberado?: boolean;
  foco?: boolean;
}

export interface Puntero {
  id: string;
  desde: string;
  hacia: string;
  colgante: boolean;
}

export interface Intervalos {
  reloj: number;
  almacenamiento?: { desde: number; hasta?: number };
  vida?: { desde: number; hasta?: number };
}

export interface FotoMemoria {
  estaticos: readonly Caja[];
  pila: readonly Marco[];
  monton: readonly Bloque[];
  punteros: readonly Puntero[];
  salida: readonly string[];
  excepcion?: { tipo: string; marco: string };
  fallo?: Fallo;
  intervalos: Intervalos;
}

type Lineas = number | readonly number[];
const lista = (l: Lineas) => (typeof l === "number" ? [l] : l);

export class Grabador<F> {
  readonly pasos: PasoTraza<F>[] = [];
  private pendiente: (() => void) | undefined;

  constructor(private foto: () => F) {}

  paso(lineas: Lineas, accion: () => string | void, nota?: string) {
    const texto = accion();
    this.pasos.push({
      texto: nota ?? texto ?? "",
      lineas: lista(lineas),
      foto: this.foto(),
    });
    this.pendiente?.();
    this.pendiente = undefined;
  }

  pregunta(
    lineas: Lineas,
    p: Pregunta & { acierto: string; respuesta?: () => string },
  ) {
    const { acierto, respuesta, ...resto } = p;
    const paso: PasoTraza<F> = {
      texto: acierto,
      lineas: lista(lineas),
      foto: this.foto(),
      predice: { ...resto, respuesta: "" },
    };
    this.pasos.push(paso);
    if (respuesta)
      this.pendiente = () => {
        paso.predice!.respuesta = respuesta();
      };
  }
}

export function responderPorSalida<F extends { salida: readonly string[] }>(
  pasos: PasoTraza<F>[],
) {
  const final = pasos.at(-1)?.foto.salida ?? [];
  for (const paso of pasos) {
    if (!paso.predice) continue;
    const futuro = final.slice(paso.foto.salida.length);
    const acierto = [...paso.predice.opciones]
      .map((o) => o.id.split("|"))
      .filter((lineas) => lineas.every((l, k) => futuro[k] === l))
      .sort((a, b) => b.length - a.length)[0];
    if (!acierto)
      throw new Error(`Ninguna opción acierta: ${paso.predice.pregunta}`);
    paso.predice = { ...paso.predice, respuesta: acierto.join("|") };
  }
  return pasos;
}
