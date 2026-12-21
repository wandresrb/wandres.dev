// El camino de salida: devolver los bytes al disco que el usuario sí controla.
const raiz = await navigator.storage.getDirectory();
const origen = await (await raiz.getFileHandle('db.sqlite')).getFile();

const destino = await window.showSaveFilePicker({ suggestedName: 'db.sqlite' });
const w = await destino.createWritable();
await w.write(origen);          // el flujo va de OPFS al disco real
await w.close();
