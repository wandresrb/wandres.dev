import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { IndexeddbPersistence } from "y-indexeddb";

const doc = new Y.Doc();

// Persistencia local: el documento esta disponible al instante
const local = new IndexeddbPersistence("mi-documento", doc);
local.whenSynced.then(() => console.log("cargado desde indexeddb"));

// Red: solo hay que sincronizar las diferencias
const red = new WebsocketProvider("wss://ejemplo.dev", "mi-documento", doc);
