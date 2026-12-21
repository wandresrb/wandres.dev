import { Buffer } from "node:buffer";

const buf = Buffer.from("edge", "utf8");
buf instanceof Uint8Array;        // true: es un Uint8Array de pleno derecho
const vista = new Uint8Array(buf); // y de vuelta a la API web sin friccion
