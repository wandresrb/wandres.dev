import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x11111b);
const camera = new THREE.PerspectiveCamera(
  50, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.set(0, 0, 4);

const material = new THREE.ShaderMaterial({
  uniforms: {
    uDireccionLuz: { value: new THREE.Vector3(0.6, 0.8, 0.4).normalize() },
    uColorLuz: { value: new THREE.Color(0xfff4d6) },
    uColorBase: { value: new THREE.Color(0x89b4fa) },
  },
  vertexShader: `
    varying vec3 vNormalVista;
    void main() {
      vNormalVista = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uDireccionLuz;
    uniform vec3 uColorLuz;
    uniform vec3 uColorBase;
    varying vec3 vNormalVista;

    void main() {
      vec3 n = normalize(vNormalVista);
      // La direccion de la luz llega en espacio de mundo; hay que llevarla
      // al mismo espacio que la normal. viewMatrix la rota sin trasladarla.
      vec3 l = normalize((viewMatrix * vec4(uDireccionLuz, 0.0)).xyz);

      // Ley de Lambert: coseno recortado a cero.
      float difusa = max(dot(n, l), 0.0);

      vec3 color = uColorBase * (0.08 + difusa * 1.0) * uColorLuz;
      gl_FragColor = vec4(color, 1.0);
    }
  `,
});

const malla = new THREE.Mesh(new THREE.TorusKnotGeometry(0.8, 0.3, 200, 32), material);
scene.add(malla);

renderer.setAnimationLoop(() => {
  malla.rotation.y += 0.005;
  renderer.render(scene, camera);
});
