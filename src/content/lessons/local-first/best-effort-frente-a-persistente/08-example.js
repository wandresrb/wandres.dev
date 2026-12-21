// El estado por defecto, comprobado antes de pedir nada
const modo = await navigator.storage.persisted(); // false en un origen nuevo

if (!modo) {
  // No es una anomalia: es el punto de partida de todo el mundo.
  // Marca los datos que no toleran desaparecer y decide su plan.
  await asegurarQueLoImportanteEstaSincronizadoOExportable();
}
