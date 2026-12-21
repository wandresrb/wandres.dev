import * as THREE from 'three';

// La configuracion tipica y por que cada linea esta ahi
const cristal = new THREE.MeshStandardMaterial({
  transparent: true,     // entra en la lista de transparentes, se ordena
  opacity: 0.4,          // el factor de mezcla
  depthWrite: false,     // no ocluye a lo que viene detras: obligatorio
  side: THREE.DoubleSide // se ven las caras traseras, y ahi empieza el lio
});
