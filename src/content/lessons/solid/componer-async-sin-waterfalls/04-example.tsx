// ACCIDENTAL: notificaciones no necesita el usuario, pero espera por el
const usuario = createAsync(() => getUsuario(props.id));
const notis = createAsync(() => {
  usuario();                       // dependencia FALSA: no usa su valor
  return getNotificaciones(props.id);
});

// PARALELO: dos derivaciones independientes vuelan a la vez
const usuario2 = createAsync(() => getUsuario(props.id));
const notis2 = createAsync(() => getNotificaciones(props.id));
