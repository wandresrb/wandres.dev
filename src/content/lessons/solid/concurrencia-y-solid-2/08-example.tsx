import { createAsync } from "@solidjs/router";

// La lectura suspende sola; no orquestas recurso ni Suspense a mano
const usuario = createAsync(() => obtenerUsuario(id()));
const perfil = createAsync(() => obtenerPerfil(usuario()?.id));
// perfil depende de usuario: el grafo encadena las esperas por sí mismo
