// Antes de tratar el almacen local como fuente unica de verdad
const yaPersistido = await navigator.storage.persisted();
const concedido = yaPersistido || (await navigator.storage.persist());
if (!concedido) {
  // sigues siendo desalojable: exporta, sincroniza o avisa. No lo ignores
}
