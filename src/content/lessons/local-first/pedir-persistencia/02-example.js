async function asegurarPersistencia() {
  if (!navigator.storage || !navigator.storage.persist) {
    return false; // el navegador no implementa el StorageManager
  }
  if (await navigator.storage.persisted()) {
    return true; // ya somos persistentes: no vuelvas a pedirlo
  }
  return navigator.storage.persist(); // true o false, lo decide el navegador
}
