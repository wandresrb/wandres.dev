import a from "./local.js";   // relativo, contra la URL actual
import b from "/abs/mod.js";  // absoluto
import c from "zod";          // desnudo: el paquete zod
import d from "zod/mini";     // desnudo: un subpath de zod
import e from "node:fs";      // modulo interno del runtime
