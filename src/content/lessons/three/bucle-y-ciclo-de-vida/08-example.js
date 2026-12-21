let ultimoObjetoBajoCursor = null;

function frame() {
  raycaster.setFromCamera(punteroNDC, camera);
  const impactos = raycaster.intersectObjects(interactivos, false);
  const actual = impactos.length > 0 ? impactos[0].object : null;

  // La guarda es todo: solo notifica cuando el valor cambia de verdad
  if (actual !== ultimoObjetoBajoCursor) {
    ultimoObjetoBajoCursor = actual;
    control.alPasarPorEncima?.(actual ? actual.name : null);
  }

  renderer.render(scene, camera);
}
