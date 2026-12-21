// Limpieza al desmontar
function destruir() {
  ro.disconnect();
  worker.terminate();
}
