let resaltado = null;

function actualizarResaltado(controlador) {
  if (controlador.userData.modoRayo === 'screen') return;
  if (controlador.userData.agarrado) return;

  const impactos = intersecar(controlador);
  const actual = impactos.length > 0 ? impactos[0].object : null;

  if (actual === resaltado) {
    // Aunque no cambie el objeto, la longitud del rayo si cambia
    const puntero = controlador.getObjectByName('puntero');
    if (puntero && impactos.length > 0) puntero.scale.z = impactos[0].distance;
    return;
  }

  if (resaltado) resaltado.material.emissive.setHex(resaltado.userData.hexBase);
  resaltado = actual;
  if (resaltado) {
    resaltado.userData.hexBase = resaltado.material.emissive.getHex();
    resaltado.material.emissive.setHex(0x224466);
  }
}
