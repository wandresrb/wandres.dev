import { texture, uv, mx_fractal_noise_float, positionLocal, clamp } from 'three/tsl';

// Rugosidad desde un canal de textura.
material.roughnessNode = texture( mapaORM ).g;

// Metalidad procedural: metal en las zonas bajas, dielectrico arriba.
material.metalnessNode = clamp( positionLocal.y.negate().mul( 2 ), 0, 1 );

// Rugosidad ruidosa, para romper el aspecto de plastico perfecto.
material.roughnessNode = mx_fractal_noise_float( positionLocal.mul( 8 ), 3 )
  .mul( 0.5 ).add( 0.5 )
  .mul( 0.4 ).add( 0.15 );
