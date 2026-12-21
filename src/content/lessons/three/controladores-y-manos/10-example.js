controlador.addEventListener('selectstart', (evento) => {
  const c = evento.target;
  const impactos = intersecar(c);
  if (impactos.length === 0) return;

  const objeto = impactos[0].object;
  // attach conserva la transformacion en el mundo al cambiar de padre
  c.attach(objeto);
  c.userData.agarrado = objeto;
});

controlador.addEventListener('selectend', (evento) => {
  const c = evento.target;
  if (!c.userData.agarrado) return;
  grupoMundo.attach(c.userData.agarrado);
  c.userData.agarrado = null;
});
