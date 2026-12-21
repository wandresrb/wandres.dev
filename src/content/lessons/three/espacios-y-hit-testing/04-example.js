renderer.xr.addEventListener('sessionstart', () => {
  const espacio = renderer.xr.getReferenceSpace();
  espacio.addEventListener('reset', () => {
    // Todo lo colocado en coordenadas del mundo ha quedado desplazado.
    // Lo que este anclado a superficies detectadas sigue bien.
    recolocarInterfazFlotante();
  });
});
