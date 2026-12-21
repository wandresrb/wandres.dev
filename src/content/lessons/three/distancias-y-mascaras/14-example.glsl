float aa( float d ) { return max( fwidth( d ), 1e-5 ); }

// Relleno
float relleno = 1.0 - smoothstep( -aa( d ), aa( d ), d );

// Contorno de grosor g centrado en el borde
float contorno = 1.0 - smoothstep( g - aa( d ), g + aa( d ), abs( d ) );

// Resplandor exterior con caida exponencial
float resplandor = exp( -max( d, 0.0 ) * 30.0 );

// Sombra proyectada: el mismo campo evaluado con un desplazamiento
float sombra = 1.0 - smoothstep( -0.01, 0.03, campo( p - vec2( 0.02, -0.02 ) ) );

// Bandas concentricas, utiles para ver el campo mientras depuras
float bandas = 0.5 + 0.5 * cos( d * 120.0 );
