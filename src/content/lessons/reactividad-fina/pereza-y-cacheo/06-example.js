// MAL: efecto secundario en un memo
const usuario = memo(() => {
  registrarAnalitica('usuario_calculado');   // cuantas veces? cuando?
  localStorage.setItem('ultimo', id());       // puede no ocurrir nunca
  return buscarUsuario(id());
});

// BIEN: el memo deriva, el efecto actua
const usuario = memo(() => buscarUsuario(id()));
efecto(() => {
  registrarAnalitica('usuario_calculado');
  localStorage.setItem('ultimo', id());
});
