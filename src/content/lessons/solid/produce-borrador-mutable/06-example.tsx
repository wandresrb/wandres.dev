// produce sobre todo el estado
setEstado(produce((s) => { s.usuario.edad += 1; }));

// produce acotado a la rama usuario: el borrador ES usuario
setEstado("usuario", produce((u) => {
  u.edad += 1;
  u.nombre = "Grace";
}));
