// La API cruza la frontera con operaciones gruesas, no por caracter
import { LoroDoc } from "loro-crdt";

const doc = new LoroDoc();
const texto = doc.getText("contenido");
texto.insert(0, "Hola mundo");     // una llamada, no diez
const bytes = doc.export({ mode: "snapshot" });
