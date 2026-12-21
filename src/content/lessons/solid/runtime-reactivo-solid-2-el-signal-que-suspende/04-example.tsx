import { createAsync } from "@solidjs/router";

const usuario = createAsync(() => getUsuario(id()));

// En 2.0 esta lectura no devuelve undefined si usuario no llego:
// SUSPENDE esta computacion y la reprograma cuando resuelva.
const inicial = () => usuario().nombre[0];
