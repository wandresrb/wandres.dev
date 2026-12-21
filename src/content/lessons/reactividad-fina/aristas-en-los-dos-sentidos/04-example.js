function marcar(fuente) {
  for (const obs of fuente.observadores) obs.estado = SUCIO;
}
