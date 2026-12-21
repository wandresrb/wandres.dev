import * as THREE from 'three';

/**
 * Remapea el atributo uv de una geometria a un subrectangulo del atlas.
 * @param {THREE.BufferGeometry} geometria
 * @param {{x:number, y:number, w:number, h:number}} rect en unidades 0..1
 */
function remapearUV(geometria, rect) {
  const uv = geometria.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    uv.setXY(i, rect.x + u * rect.w, rect.y + v * rect.h);
  }
  uv.needsUpdate = true;
}

const atlas = new THREE.TextureLoader().load('/texturas/atlas.png');
atlas.colorSpace = THREE.SRGBColorSpace;

const caja = new THREE.BoxGeometry(1, 1, 1);
remapearUV(caja, { x: 0, y: 0, w: 0.25, h: 0.25 });

const malla = new THREE.Mesh(caja, new THREE.MeshStandardMaterial({ map: atlas }));
