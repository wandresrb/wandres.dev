import * as THREE from 'three/webgpu';

const material = new THREE.MeshPhysicalNodeMaterial( {
  color: 0x0000ff,
  metalness: 0.9,
  roughness: 0.5,
  clearcoat: 1.0,
  clearcoatRoughness: 0.1,
  normalMap: mapaNormal,
  normalScale: new THREE.Vector2( 0.15, 0.15 )
} );
