// Yjs: la recoleccion se decide al crear el documento
const conGc  = new Y.Doc({ gc: true });    // compacto, sin instantaneas historicas
const sinGc  = new Y.Doc({ gc: false });   // permite comparar versiones, crece mas

// Automerge: guardar produce una representacion densa de toda la historia
const bytes = Automerge.save(doc);         // comprime, no poda

// Las bibliotecas mas recientes exponen un recorte explicito de historia
// doc.export({ mode: "shallow-snapshot", frontiers });   // estilo clon superficial
