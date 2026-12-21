import { mx_fractal_noise_float, positionLocal, mix, color } from 'three/tsl';

const veta = mx_fractal_noise_float( positionLocal.mul( 3 ), 5, 2, 0.55 )
  .mul( 0.5 ).add( 0.5 )
  .toVar( 'veta' );

material.colorNode = mix( color( 0xe8e2d6 ), color( 0x6b5f4b ), veta );
