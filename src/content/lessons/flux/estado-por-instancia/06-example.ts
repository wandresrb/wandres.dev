interface EstadoModales {
  porClave: Record<string, EstadoModal>
  pila: string[]   // el orden es estado, y no vive en el mapa
}
