import { uv, smoothstep, length } from 'three/tsl';

// Un disco que se desvanece en el borde.
material.transparent = true;
material.opacityNode = length( uv().sub( 0.5 ) ).smoothstep( 0.5, 0.3 );
