const doc1 = new Y.Doc();
const doc2 = new Y.Doc();

doc1.on("update", (update) => Y.applyUpdate(doc2, update));
doc2.on("update", (update) => Y.applyUpdate(doc1, update));

doc1.getArray("bloques").insert(0, ["hola"]);
doc2.getArray("bloques").get(0); // "hola"
