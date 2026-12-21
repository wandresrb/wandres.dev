// Antes
vec3 color;
if ( d < 0.25 ) color = colorA;
else            color = colorB;

// Despues, con corte duro
float m = step( 0.25, d );          // 0 si d < 0.25, 1 si no
vec3 color = mix( colorA, colorB, m );

// Despues, con borde suave de 0.01 unidades
float m = smoothstep( 0.245, 0.255, d );
vec3 color = mix( colorA, colorB, m );
