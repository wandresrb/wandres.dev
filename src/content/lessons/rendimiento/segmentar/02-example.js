function tipoDispositivo() {
  // navigator.userAgentData existe en Chromium.
  if (navigator.userAgentData) {
    return navigator.userAgentData.mobile ? 'movil' : 'escritorio';
  }
  // Respaldo por consulta de medios, imperfecto pero estable.
  return matchMedia('(pointer: coarse)').matches ? 'movil' : 'escritorio';
}
