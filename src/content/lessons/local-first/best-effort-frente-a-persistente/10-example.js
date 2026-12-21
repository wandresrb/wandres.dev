// En desarrollo, hazlo visible: lo que no se ve no se diseña
if (import.meta.env.DEV) {
  const modo = (await navigator.storage.persisted()) ? "PERSISTENTE" : "BEST-EFFORT";
  document.body.dataset.almacenamiento = modo;
  console.warn("Modo de almacenamiento:", modo);
}
