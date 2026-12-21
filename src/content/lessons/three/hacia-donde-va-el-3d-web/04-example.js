import * as THREE from 'three/webgpu';
import { mix, uv, sin, time, vec3, positionLocal, float } from 'three/tsl';

const material = new THREE.MeshStandardNodeMaterial();

// El color sale de un grafo, no de una cadena
material.colorNode = mix(
  vec3(0.1, 0.3, 0.8),
  vec3(0.9, 0.4, 0.2),
  uv().y,
);

// Y el desplazamiento de vertices, de otro
material.positionNode = positionLocal.add(
  vec3(0, sin(positionLocal.x.mul(4).add(time)).mul(0.1), 0),
);
