// el hilo principal presenta a dos workers y se retira del camino
const canal = new MessageChannel();
const lector = new Worker('/lector.js', { type: 'module' });
const indice = new Worker('/indice.js', { type: 'module' });

lector.postMessage({ tipo: 'canal', puerto: canal.port1 }, [canal.port1]);
indice.postMessage({ tipo: 'canal', puerto: canal.port2 }, [canal.port2]);
// desde ahora los dos hablan directamente: la interfaz no ve ese trafico
