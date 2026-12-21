// Marcas de tiempo alrededor de un pass, si el adaptador lo permite.
const conTiempo = adapter.features.has('timestamp-query');
const querySet = conTiempo
  ? device.createQuerySet({ type: 'timestamp', count: 2 })
  : null;

const pass = enc.beginComputePass(
  querySet ? { timestampWrites: { querySet, beginningOfPassWriteIndex: 0,
                                  endOfPassWriteIndex: 1 } } : {});
// ... dispatches ...
pass.end();
if (querySet) { enc.resolveQuerySet(querySet, 0, 2, bufResolucion, 0); }
