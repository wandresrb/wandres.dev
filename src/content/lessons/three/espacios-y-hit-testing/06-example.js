import * as THREE from 'three';

const objetivo = new THREE.Vector3();
const direccion = new THREE.Vector3();

function seguirConRetraso(panel, camaraXR, dt) {
  camaraXR.getWorldDirection(direccion);
  objetivo.copy(camaraXR.position).addScaledVector(direccion, 1.5);
  objetivo.y = camaraXR.position.y - 0.2;

  const desviacion = panel.position.distanceTo(objetivo);
  if (desviacion > 0.6) panel.userData.siguiendo = true;
  if (desviacion < 0.05) panel.userData.siguiendo = false;

  if (panel.userData.siguiendo) {
    // Amortiguado independiente del framerate
    const k = 1 - Math.exp(-4 * dt);
    panel.position.lerp(objetivo, k);
    panel.lookAt(camaraXR.position);
  }
}
