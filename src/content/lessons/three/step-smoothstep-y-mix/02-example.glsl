// Lo que smoothstep calcula, escrito a mano
float t = clamp( ( x - b0 ) / ( b1 - b0 ), 0.0, 1.0 );
float resultado = t * t * ( 3.0 - 2.0 * t );
