import * as THREE from 'three';

const scene = new THREE.Scene();

// Una puerta que gira sobre su bisagra izquierda, no sobre su centro.
const ANCHO = 1.2;

const bisagra = new THREE.Group();
bisagra.position.set(-ANCHO / 2, 0, 0);       // aqui esta el eje de giro
scene.add(bisagra);

const hoja = new THREE.Mesh(
  new THREE.BoxGeometry(ANCHO, 2, 0.06),
  new THREE.MeshStandardMaterial({ color: 0xf9e2af })
);
hoja.position.x = ANCHO / 2;                   // desplazada para que su borde caiga en la bisagra
bisagra.add(hoja);

// Abrir la puerta es rotar el contenedor, no la hoja.
export function abrir(gradosAbiertos) {
  bisagra.rotation.y = THREE.MathUtils.degToRad(gradosAbiertos);
}
