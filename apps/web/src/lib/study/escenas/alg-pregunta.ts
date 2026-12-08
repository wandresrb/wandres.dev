export interface Pregunta {
  texto: string;
  opciones: readonly string[];
  respuesta: string;
  pista: string;
}

export interface PasoDeEscena {
  texto: string;
  pregunta?: Pregunta | undefined;
}
