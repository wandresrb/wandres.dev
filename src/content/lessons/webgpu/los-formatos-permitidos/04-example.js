function formatoIntermedio(device) {
  if (admiteStorage(device, 'r16float')) return 'r16float';   // 2 bytes
  return 'r32float';                                           // 4 bytes, siempre
}
