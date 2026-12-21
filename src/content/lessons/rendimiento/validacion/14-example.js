function etagDeRegistro(registro) {
  return `"${registro.id}-${registro.version}"`;
}
