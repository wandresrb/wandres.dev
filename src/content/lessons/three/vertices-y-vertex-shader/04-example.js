import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  50, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.set(0, 0, 4);

const material = new THREE.ShaderMaterial({
  uniforms: {
    uTiempo: { value: 0 },
    uAmplitud: { value: 0.15 },
  },
  vertexShader: `
    uniform float uTiempo;
    uniform float uAmplitud;
    varying vec3 vNormal;

    void main() {
      // La deformacion ocurre en espacio de modelo, antes de cualquier matriz.
      float onda = sin(position.y * 6.0 + uTiempo * 2.0) * uAmplitud;
      vec3 desplazada = position + normal * onda;

      vNormal = normalize(normalMatrix * normal);

      // Unica salida obligatoria: la posicion en espacio de recorte.
      gl_Position = projectionMatrix * modelViewMatrix * vec4(desplazada, 1.0);
    }
  `,
  fragmentShader: `
    varying vec3 vNormal;

    void main() {
      float luz = max(dot(normalize(vNormal), normalize(vec3(0.5, 0.8, 1.0))), 0.0);
      gl_FragColor = vec4(vec3(0.15) + vec3(0.54, 0.71, 0.98) * luz, 1.0);
    }
  `,
});

const malla = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), material);
scene.add(malla);

renderer.setAnimationLoop((tiempo) => {
  material.uniforms.uTiempo.value = tiempo / 1000;
  renderer.render(scene, camera);
});
