renderer.xr.addEventListener('sessionstart', () => {
  const sesion = renderer.xr.getSession();
  const concedidas = sesion.enabledFeatures ?? [];

  const hayLuz = concedidas.includes('light-estimation');
  const hayAnclas = concedidas.includes('anchors');

  if (!hayLuz) {
    // Usa una iluminacion fija razonable en lugar de la estimada
    luzAmbiente.intensity = 1.2;
  }
});
