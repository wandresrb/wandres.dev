const onStorage = (e: StorageEvent) => {
  if (e.key === clave && e.newValue !== null) {
    setValor(() => serde.parse(e.newValue) as T);
  }
};
window.addEventListener("storage", onStorage);
onCleanup(() => window.removeEventListener("storage", onStorage));
