setEstado(produce((s) => {
  delete s.usuario.edad;    // borrar una clave: registrado
  s.etiquetas.splice(0, 1); // mutar el array en sitio: registrado
  return { otro: "estado" }; // IGNORADO: produce no mira el retorno
}));
