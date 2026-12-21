// Las dos mitades se exportan por separado y sirven para cosas distintas
const cambios = doc.export({ mode: "update" });   // historia incremental
const completo = doc.export({ mode: "snapshot" }); // estado mas historia

const otro = new LoroDoc();
otro.import(completo);
otro.checkout(version); // el estado se recalcula, no se deshace
