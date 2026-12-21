import * as THREE from 'three';

const inicio = new THREE.Quaternion();
const fin = new THREE.Quaternion().setFromAxisAngle(
  new THREE.Vector3(0, 1, 0),
  THREE.MathUtils.degToRad(160)
);

const _tmp = new THREE.Quaternion();

function nlerp(a, b, t, destino) {
  return destino.set(
    a.x + (b.x - a.x) * t,
    a.y + (b.y - a.y) * t,
    a.z + (b.z - a.z) * t,
    a.w + (b.w - a.w) * t
  ).normalize();
}

console.log('  t   slerp   nlerp');
for (let i = 0; i <= 4; i++) {
  const t = i / 4;
  const conSlerp = new THREE.Quaternion().slerpQuaternions(inicio, fin, t);
  const conNlerp = nlerp(inicio, fin, t, _tmp);

  const gradosSlerp = THREE.MathUtils.radToDeg(inicio.angleTo(conSlerp));
  const gradosNlerp = THREE.MathUtils.radToDeg(inicio.angleTo(conNlerp));
  console.log(`${t.toFixed(2)}  ${gradosSlerp.toFixed(1)}   ${gradosNlerp.toFixed(1)}`);
}
