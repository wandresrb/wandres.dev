// initialValue elimina el undefined inicial; util para listas
const usuario = createAsync(() => getUsuario(props.id), {
  initialValue: undefined,
  deferStream: true, // en SSR, espera a este dato antes de emitir HTML
});
