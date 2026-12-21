renderer.xr.addEventListener('sessionstart', () => {
  // Ajustes solo para el visor: menos post-proceso, sombras mas baratas
  composer.enabled = false;
  renderer.shadowMap.autoUpdate = false;
});

renderer.xr.addEventListener('sessionend', () => {
  composer.enabled = true;
  renderer.shadowMap.autoUpdate = true;
});
