import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(1000, 600);

const tamano = new THREE.Vector2();
const buffer = new THREE.Vector2();

for (const dpr of [1, 2, 3]) {
  renderer.setPixelRatio(dpr);
  renderer.getSize(tamano);
  renderer.getDrawingBufferSize(buffer);
  const pixeles = buffer.x * buffer.y;
  console.log(
    `dpr ${dpr}: presentacion ${tamano.x}x${tamano.y}, ` +
    `buffer ${buffer.x}x${buffer.y}, ${(pixeles / 1e6).toFixed(2)} megapixeles`
  );
}
