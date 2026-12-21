import * as THREE from 'three';

const scene = new THREE.Scene();

const torreta = new THREE.Object3D();
scene.add(torreta);

const objetivo = new THREE.Vector3(5, 0, 5);

// Opcion A: lookAt. Rapida, pero fija tambien el giro sobre el eje de vista.
torreta.lookAt(objetivo);

// Opcion B: la rotacion minima desde la direccion actual. No introduce alabeo.
const _actual = new THREE.Vector3();
const _deseada = new THREE.Vector3();
const _giro = new THREE.Quaternion();

function apuntarSinAlabeo(objeto, punto) {
  objeto.getWorldDirection(_actual);                    // eje Z positivo del objeto
  _deseada.subVectors(punto, objeto.position).normalize();
  _giro.setFromUnitVectors(_actual, _deseada);
  objeto.quaternion.premultiply(_giro);                 // el giro se aplica despues
}

apuntarSinAlabeo(torreta, objetivo);
