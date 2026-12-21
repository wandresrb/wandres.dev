const { usage, quota } = await navigator.storage.estimate();
const porcentaje = (usage / quota) * 100;

await navigator.storage.persisted();   // ¿ya soy persistente?
await navigator.storage.persist();     // pedir la promoción
