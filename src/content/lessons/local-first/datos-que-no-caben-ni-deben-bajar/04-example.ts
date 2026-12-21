// Lo que el navegador te concede no es lo que le pides.
const { quota, usage } = await navigator.storage.estimate();
// quota es una estimacion, cambia con el disco libre y no es un contrato.

const persistente = await navigator.storage.persist();
// persistente === false es una respuesta valida y frecuente.
// Sin persistencia, el desalojo bajo presion de disco es silencioso:
// no hay evento, no hay aviso, no hay forma de recuperarlo.
