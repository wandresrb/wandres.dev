function reponerEstadoDelRenderer() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

  // Los render targets del post-proceso hay que redimensionarlos
  composer?.setSize(contenedor.clientWidth, contenedor.clientHeight);
}
