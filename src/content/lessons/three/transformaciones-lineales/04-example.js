import * as THREE from 'three';

function describir(nombre, m) {
  const e = m.elements;
  const columnaX = new THREE.Vector3(e[0], e[1], e[2]);
  const columnaY = new THREE.Vector3(e[4], e[5], e[6]);
  const columnaZ = new THREE.Vector3(e[8], e[9], e[10]);
  const traslacion = new THREE.Vector3(e[12], e[13], e[14]);

  console.log(nombre);
  console.log('  X va a', columnaX.toArray().map((n) => +n.toFixed(3)));
  console.log('  Y va a', columnaY.toArray().map((n) => +n.toFixed(3)));
  console.log('  Z va a', columnaZ.toArray().map((n) => +n.toFixed(3)));
  console.log('  traslacion', traslacion.toArray());
  console.log('  determinante', +m.determinant().toFixed(3));
  console.log('  es rotacion pura:', Math.abs(columnaX.length() - 1) < 1e-6
    && Math.abs(columnaX.dot(columnaY)) < 1e-6);
}

describir('rotacion en Y de 45 grados', new THREE.Matrix4().makeRotationY(Math.PI / 4));
describir('escalado no uniforme', new THREE.Matrix4().makeScale(2, 0.5, 1));
describir('cizalla', new THREE.Matrix4().set(
  1, 0.5, 0, 0,
  0, 1,   0, 0,
  0, 0,   1, 0,
  0, 0,   0, 1
));
