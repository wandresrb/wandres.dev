const usuario = createAsync(() => getUsuario(props.id));

function alGuardar() {
  // en un evento no hay Suspense que atrape lo pendiente
  const u = usuario.latest;   // valor actual o previo, sin suspender
  if (!u) return;             // defiende el caso de que aun no haya llegado
  guardarPreferencias(u.id);
}
