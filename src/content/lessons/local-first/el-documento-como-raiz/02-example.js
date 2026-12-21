import * as Y from "yjs";

const doc = new Y.Doc();

// Definir tipos de primer nivel. Idempotente: siempre el mismo objeto.
const titulo = doc.getText("titulo");
const bloques = doc.getArray("bloques");
const meta = doc.getMap("meta");
const cuerpo = doc.getXmlFragment("cuerpo");

// Forma general equivalente
const otro = doc.get("titulo", Y.Text); // otro === titulo
