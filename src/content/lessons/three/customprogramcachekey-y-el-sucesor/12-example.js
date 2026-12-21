import { MeshStandardNodeMaterial } from 'three/webgpu';
import { color, uniform, mix, materialColor } from 'three/tsl';

const tinte = uniform( new THREE.Color( 0xff8844 ) );

const material = new MeshStandardNodeMaterial( { roughness: 0.35 } );
material.colorNode = mix( materialColor, tinte, 0.25 );
