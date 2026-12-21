function prepararControlador(indice) {
  const controlador = renderer.xr.getController(indice);

  controlador.addEventListener('connected', (evento) => {
    const datos = evento.data;   // XRInputSource
    controlador.userData.modoRayo = datos.targetRayMode;
    controlador.userData.mano = datos.handedness;   // 'left' | 'right' | 'none'
    controlador.add(construirPuntero(datos.targetRayMode));
  });

  controlador.addEventListener('disconnected', () => {
    const hijo = controlador.children[0];
    if (hijo) {
      controlador.remove(hijo);
      hijo.geometry?.dispose();
      hijo.material?.dispose();
    }
    controlador.userData.modoRayo = null;
  });

  return controlador;
}
