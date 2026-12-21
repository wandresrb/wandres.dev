const raiz = await navigator.storage.getDirectory();
const h = await raiz.getFileHandle('nota.txt', { create: true });

const w = await h.createWritable();
await w.write('hola mundo');                            // escribe y avanza
await w.write({ type: 'seek', position: 0 });           // reposiciona
await w.write({ type: 'write', position: 5, data: 'MUNDO' });
await w.truncate(10);                                   // recorta o rellena
await w.close();                                        // aquí se publica
