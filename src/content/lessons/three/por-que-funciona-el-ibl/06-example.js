// La consecuencia practica: metalness y roughness controlan
// cuanto y como se consulta el entorno.
const metal = new THREE.MeshStandardMaterial( {
  metalness: 1.0,   // sin difuso: TODO el color viene del entorno
  roughness: 0.15,  // reflejo casi nitido: mip bajo del PMREM
} );

const yeso = new THREE.MeshStandardMaterial( {
  metalness: 0.0,   // sin especular apenas: casi todo difuso
  roughness: 0.95,  // el especular que hay viene del mip mas alto
} );
