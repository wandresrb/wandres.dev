// productor, en cualquier agente
Atomics.store(estado, 0, 1);
Atomics.notify(estado, 0, 1);        // despierta a un durmiente

// consumidor, SOLO dentro de un Worker
Atomics.wait(estado, 0, 0);          // bloquea el hilo hasta que deje de valer 0
const v = Atomics.load(estado, 0);

// el hilo principal no puede bloquear, pero puede esperar sin bloquear
const { value } = Atomics.waitAsync(estado, 0, 0);
await value;
