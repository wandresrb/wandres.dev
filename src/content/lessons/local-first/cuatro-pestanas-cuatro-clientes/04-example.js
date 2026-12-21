// Minimo indispensable mientras haya varias pestanas emitiendo
function esperaConRuido(intento) {
  const base = Math.min(30000, 500 * 2 ** intento);
  return base / 2 + Math.random() * base;   // desincroniza las pestanas
}
