// El protocolo del contenedor, simplificado y a mano.
await __webpack_init_sharing__("default");
const container = window.remoteUI;                 // vino de remoteEntry.js
await container.init(__webpack_share_scopes__.default);
const factory = await container.get("./Boton");    // pide un modulo expuesto
const Modulo = factory();                            // lo evalua bajo demanda
