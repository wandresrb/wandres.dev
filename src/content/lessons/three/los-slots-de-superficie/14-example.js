import {
  color, mix, float, positionLocal, mx_fractal_noise_float, smoothstep
} from 'three/tsl';

// Una unica mascara, calculada una vez y compartida.
const oxido = mx_fractal_noise_float( positionLocal.mul( 4 ), 4 )
  .mul( 0.5 ).add( 0.5 )
  .smoothstep( 0.45, 0.65 )
  .toVar( 'oxido' );

const material = new THREE.MeshStandardNodeMaterial();

material.colorNode     = mix( color( 0x8899aa ), color( 0x6b3a1f ), oxido );
material.roughnessNode = mix( float( 0.15 ), float( 0.9 ), oxido );
material.metalnessNode = mix( float( 1.0 ), float( 0.0 ), oxido );
