// En el hilo principal: NUNCA usar Atomics.wait, bloquearia la interfaz
Atomics.store(control, 0, 1);
Atomics.notify(control, 0);
// Y esperar el resultado de forma asincrona
const { value } = await Atomics.waitAsync(control, 0, 1).value;
