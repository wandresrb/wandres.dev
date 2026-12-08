export interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
}

export interface PasoBase {
  texto: string;
  predice?: Pregunta | undefined;
}

export interface Dato {
  nombre: string;
  valor: string;
  activa?: boolean;
}

export interface Medida {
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

export interface Tabla {
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
}

export const mil = (v: number) => v.toLocaleString("es");

export function azar(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

export function barajar(n: number, semilla: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  const r = azar(semilla);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
