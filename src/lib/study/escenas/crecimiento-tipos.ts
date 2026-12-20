export interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
}

export interface Base {
  texto: string;
  predice?: Pregunta;
}

export interface Dato {
  nombre: string;
  valor: string;
  activa?: boolean;
}

export interface Linea {
  texto: string;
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

export const mil = (v: number) => v.toLocaleString("es");
export const opciones = (valores: readonly (string | number)[]) =>
  valores.map((v) => ({
    valor: v,
    etiqueta: typeof v === "number" ? mil(v) : v,
  }));
