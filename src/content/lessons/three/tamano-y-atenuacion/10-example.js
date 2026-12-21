import * as THREE from 'three';

const COUNT = 20000;
const positions = new Float32Array(COUNT * 3);
const sizes = new Float32Array(COUNT);

for (let i = 0; i < COUNT; i++) {
  positions[i * 3 + 0] = (Math.random() - 0.5) * 10;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
  // Distribucion sesgada: muchas pequenas, pocas grandes.
  sizes[i] = 0.02 + Math.pow(Math.random(), 4) * 0.35;
}

const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

const pixelRatio = Math.min(window.devicePixelRatio, 2);

const material = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: {
    uPixelRatio: { value: pixelRatio },
    uAlturaCSS: { value: window.innerHeight },
    uColor: { value: new THREE.Color(0x94e2d5) }
  },
  vertexShader: `
    attribute float aSize;
    uniform float uPixelRatio;
    uniform float uAlturaCSS;

    void main() {
      vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
      gl_Position = projectionMatrix * mvPosition;
      gl_PointSize = aSize * uPixelRatio * ( uAlturaCSS * 0.5 ) / -mvPosition.z;
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;

    void main() {
      // Recorta el cuadrado a un disco y suaviza el borde.
      vec2 centrado = gl_PointCoord - 0.5;
      float d = length( centrado );
      float alfa = smoothstep( 0.5, 0.35, d );
      if ( alfa < 0.01 ) discard;
      gl_FragColor = vec4( uColor, alfa );
    }
  `
});

const nube = new THREE.Points(geometry, material);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(pixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.add(nube);
const camera = new THREE.PerspectiveCamera(
  55, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.z = 12;

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  // Sin esto, el tamano de las particulas se descuadra al redimensionar.
  material.uniforms.uAlturaCSS.value = window.innerHeight;
});

renderer.setAnimationLoop(() => renderer.render(scene, camera));
