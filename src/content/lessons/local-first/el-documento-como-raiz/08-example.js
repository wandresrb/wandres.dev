const sv2 = Y.encodeStateVector(doc2);        // que tiene ya doc2
const diff = Y.encodeStateAsUpdate(doc1, sv2); // solo lo que le falta
Y.applyUpdate(doc2, diff);

// Tambien se puede calcular sin cargar el documento en memoria
const sv = Y.encodeStateVectorFromUpdate(estadoBinario);
const parcial = Y.diffUpdate(otroEstadoBinario, sv);
const fusionado = Y.mergeUpdates([estadoBinario, parcial]);
