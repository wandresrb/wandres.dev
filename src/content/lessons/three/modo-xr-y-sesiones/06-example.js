function frame(tiempo, marcoXR) {
  if (marcoXR) {
    // Solo tiene sentido dentro de una sesion
    const espacio = renderer.xr.getReferenceSpace();
    const pose = marcoXR.getViewerPose(espacio);
    if (pose) {
      // pose.views tiene una entrada por ojo
    }
  }

  actualizar();
  renderer.render(scene, camera);
}
