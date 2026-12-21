// Estructura: [0] = estado, [1..] = datos
const control = new Int32Array(compartido, 0, 1);
const datos = new Float64Array(compartido, 8);

// En el worker: esperar a que el estado sea 1, sin consumir CPU
Atomics.wait(control, 0, 0);        // bloquea mientras control[0] === 0
procesar(datos);
Atomics.store(control, 0, 2);       // marcar terminado
Atomics.notify(control, 0);         // despertar a quien espere
