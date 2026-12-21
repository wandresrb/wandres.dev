import { type SetStoreFunction, type Store } from "solid-js/store";

// El tipo del setter, útil para pasarlo por props o contexto
function editarNombre(set: SetStoreFunction<Estado>, v: string) {
  set("usuario", "nombre", v); // ruta verificada contra la forma
}

// El proxy de lectura tiene su propio tipo: Store<Estado>
function leerEdad(estado: Store<Estado>) {
  return estado.usuario.edad; // number
}
