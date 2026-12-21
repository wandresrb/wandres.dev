// Version aritmetica: sin divergencia y con el borde suave
float d = length( vUv - 0.5 );
float dentro = 1.0 - smoothstep( 0.245, 0.255, d );
vec3 color = mix( vec3( 0.07, 0.07, 0.11 ), vec3( 0.96, 0.55, 0.66 ), dentro );
