// MAL: un solo evento que finge ser varios
type EventoMalo = { type: 'RESPUESTA'; datos?: string[]; error?: string }

// BIEN: cada caso, su variante, con exactamente sus datos
type EventoBueno =
  | { type: 'RESPUESTA_OK'; datos: string[] }
  | { type: 'RESPUESTA_ERROR'; error: string }
