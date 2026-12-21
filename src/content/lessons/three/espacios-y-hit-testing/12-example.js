renderer.xr.addEventListener('planesdetected', (evento) => {
  const planos = evento.data;   // XRPlaneSet
  for (const plano of planos) {
    // plano.polygon: puntos del contorno en el espacio del plano
    // plano.orientation: 'horizontal' o 'vertical'
    // plano.planeSpace: el espacio para obtener su pose
  }
});
