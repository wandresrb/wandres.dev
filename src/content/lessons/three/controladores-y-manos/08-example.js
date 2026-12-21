import * as THREE from 'three';

function construirPuntero(modo) {
  if (modo === 'tracked-pointer') {
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -1),
    ]);
    const m = new THREE.LineBasicMaterial({
      vertexColors: false,
      color: 0x88aaff,
      transparent: true,
      opacity: 0.7,
    });
    const linea = new THREE.Line(g, m);
    linea.name = 'puntero';
    linea.scale.z = 5;
    return linea;
  }

  if (modo === 'gaze') {
    const g = new THREE.RingGeometry(0.02, 0.04, 32).translate(0, 0, -1);
    const m = new THREE.MeshBasicMaterial({ opacity: 0.5, transparent: true });
    const anillo = new THREE.Mesh(g, m);
    anillo.name = 'puntero';
    return anillo;
  }

  return new THREE.Group();   // modo 'screen': nada que dibujar
}
