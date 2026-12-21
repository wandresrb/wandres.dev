import * as syncProtocol from "@y/protocols/sync";
import * as encoding from "lib0/encoding";
import * as decoding from "lib0/decoding";

// Saludo inicial: envio mi vector de estado
const enc = encoding.createEncoder();
syncProtocol.writeSyncStep1(enc, doc);
enviar(encoding.toUint8Array(enc));

// Al recibir cualquier mensaje del protocolo
const dec = decoding.createDecoder(buffer);
const respuesta = encoding.createEncoder();
syncProtocol.readSyncMessage(dec, respuesta, doc, origen);
if (encoding.length(respuesta) > 0) enviar(encoding.toUint8Array(respuesta));

// Cambios posteriores, ya en regimen estacionario
doc.on("update", (update) => {
  const e = encoding.createEncoder();
  syncProtocol.writeUpdate(e, update);
  enviar(encoding.toUint8Array(e));
});
