// Destructivo: el contenido anterior desaparece al cerrar.
const w1 = await h.createWritable();
await w1.write('x');
await w1.close();                       // el fichero mide 1 byte

// Preservando: la copia parte del contenido actual.
const w2 = await h.createWritable({ keepExistingData: true });
await w2.write({ type: 'write', position: 1_000_000, data: 'y' });
await w2.close();
