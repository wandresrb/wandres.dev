import * as THREE from 'three';

const puntero = new THREE.Vector2();

export function actualizarPuntero(evento, canvas) {
  const caja = canvas.getBoundingClientRect();
  // De pixeles del canvas a coordenadas normalizadas, con la Y invertida.
  puntero.x = ((evento.clientX - caja.left) / caja.width) * 2 - 1;
  puntero.y = -((evento.clientY - caja.top) / caja.height) * 2 + 1;
  return puntero;
}

/** Punto del mundo bajo el raton, sobre un plano horizontal a una altura dada. */
const _origen = new THREE.Vector3();
const _direccion = new THREE.Vector3();

export function puntoSobrePlano(puntero, camara, altura = 0) {
  _origen.set(puntero.x, puntero.y, -1).unproject(camara);
  _direccion.set(puntero.x, puntero.y, 1).unproject(camara).sub(_origen).normalize();

  // Interseccion recta plano, resuelta a mano: dos restas y una division.
  const t = (altura - _origen.y) / _direccion.y;
  if (!isFinite(t) || t < 0) return null;
  return _origen.clone().addScaledVector(_direccion, t);
}
