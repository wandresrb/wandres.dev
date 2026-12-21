import { ShaderChunk } from 'three';

ShaderChunk.ruido_valor = /* glsl */`
  float hash21( vec2 p ) {
    p = fract( p * vec2( 233.34, 851.73 ) );
    p += dot( p, p + 23.45 );
    return fract( p.x * p.y );
  }

  float ruidoValor( vec2 p ) {
    vec2 i = floor( p );
    vec2 f = fract( p );
    vec2 u = f * f * ( 3.0 - 2.0 * f );
    return mix(
      mix( hash21( i + vec2( 0.0, 0.0 ) ), hash21( i + vec2( 1.0, 0.0 ) ), u.x ),
      mix( hash21( i + vec2( 0.0, 1.0 ) ), hash21( i + vec2( 1.0, 1.0 ) ), u.x ),
      u.y
    );
  }
`;

material.onBeforeCompile = ( shader ) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <common>',
    `#include <common>
     #include <ruido_valor>`
  );
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <map_fragment>',
    `#include <map_fragment>
     float n = ruidoValor( vMapUv * 12.0 );
     diffuseColor.rgb *= mix( 0.7, 1.0, n );`
  );
};
