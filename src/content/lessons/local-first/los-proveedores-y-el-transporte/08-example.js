const doc = new Y.Doc({ gc: false }); // condicion previa imprescindible

const version = Y.snapshot(doc);      // { sv: vector de estado, ds: borrados }
const guardable = Y.encodeSnapshot(version);
// guardable es lo que hay que persistir POR CADA version que quieras conservar

const recuperada = Y.decodeSnapshot(guardable);
const docPasado = Y.createDocFromSnapshot(doc, recuperada);
Y.equalSnapshots(version, recuperada); // comparacion barata entre versiones
