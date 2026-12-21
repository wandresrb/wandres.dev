function leerEjes(controlador) {
  const fuente = controlador.userData.fuente;
  const gp = fuente?.gamepad;
  if (!gp) return { x: 0, y: 0 };
  // El layout estandar de xr-standard: ejes 2 y 3 son el joystick principal
  return { x: gp.axes[2] ?? 0, y: gp.axes[3] ?? 0 };
}
