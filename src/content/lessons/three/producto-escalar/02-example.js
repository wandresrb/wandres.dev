import * as THREE from 'three';

const _haciaObjeto = new THREE.Vector3();
const _direccionCamara = new THREE.Vector3();
const _posicionObjeto = new THREE.Vector3();
const _posicionCamara = new THREE.Vector3();

/** Devuelve true si el objeto esta en el hemisferio frontal de la camara. */
export function estaDelante(camara, objeto) {
  camara.getWorldDirection(_direccionCamara);           // ya viene normalizada
  camara.getWorldPosition(_posicionCamara);
  objeto.getWorldPosition(_posicionObjeto);
  _haciaObjeto.subVectors(_posicionObjeto, _posicionCamara);
  return _direccionCamara.dot(_haciaObjeto) > 0;
}

/** Devuelve true si el objeto cae dentro de un cono de apertura dada. */
export function estaEnElCono(origen, ejeUnitario, punto, aperturaEnGrados) {
  const cosApertura = Math.cos(THREE.MathUtils.degToRad(aperturaEnGrados));
  _haciaObjeto.subVectors(punto, origen).normalize();
  return ejeUnitario.dot(_haciaObjeto) >= cosApertura;
}
