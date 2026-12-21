import * as THREE from 'three';

const altura = new THREE.TextureLoader().load('/texturas/terreno_altura.png');
// Es un dato: sin espacio de color.

// 256 divisiones por lado: 66.049 vertices, 131.072 triangulos.
const geometria = new THREE.PlaneGeometry(20, 20, 256, 256);

const material = new THREE.MeshStandardMaterial({
  map: colorTerreno,
  normalMap: normalTerreno,      // el detalle fino, que la malla no puede dar
  displacementMap: altura,
  displacementScale: 2.5,        // altura maxima en unidades del mundo
  displacementBias: -1.0,        // desplaza el cero de referencia
  roughness: 0.95
});

const terreno = new THREE.Mesh(geometria, material);
terreno.rotation.x = -Math.PI / 2;
