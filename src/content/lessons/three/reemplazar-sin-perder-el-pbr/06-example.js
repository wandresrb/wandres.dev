import {
  materialColor, materialRoughness, materialAO,
  color, mix, float, positionLocal, mx_fractal_noise_float, clamp
} from 'three/tsl';

const suciedad = mx_fractal_noise_float( positionLocal.mul( 6 ), 4 )
  .mul( 0.5 ).add( 0.5 )
  .smoothstep( 0.4, 0.75 )
  .toVar( 'suciedad' );

const material = new THREE.MeshStandardNodeMaterial( {
  map: mapaDifuso,
  roughnessMap: mapaRugosidad,
  aoMap: mapaOclusion,
  roughness: 0.6
} );

// Oscurece sobre lo que ya habia, sin perder la textura.
material.colorNode = mix( materialColor, color( 0x2b2118 ), suciedad.mul( 0.7 ) );

// Sube la rugosidad partiendo de la que dice el mapa.
material.roughnessNode = clamp( materialRoughness.add( suciedad.mul( 0.35 ) ), 0, 1 );
