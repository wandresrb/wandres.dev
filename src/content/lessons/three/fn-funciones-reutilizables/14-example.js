import { Fn, float, vec3, uv, mix, color, smoothstep, fract, abs, min } from 'three/tsl';

// Distancia con signo a un circulo en espacio UV.
const sdCirculo = Fn( ( [ p, r ] ) => p.length().sub( r ), {
  return: 'float', p: 'vec2', r: 'float'
} );

// Un anillo antialiaseado a partir de cualquier campo de distancia.
const anillo = Fn( ( { d, grosor, suavidad } ) => {
  return abs( d ).smoothstep( grosor, grosor.sub( suavidad ) );
} );

const p = uv().sub( 0.5 );
const d = sdCirculo( p, 0.3 );

material.colorNode = mix(
  color( 0x0b0d14 ),
  color( 0xff7a3d ),
  anillo( { d, grosor: float( 0.02 ), suavidad: float( 0.005 ) } )
);
