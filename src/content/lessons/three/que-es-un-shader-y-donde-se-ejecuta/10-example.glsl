// Depuracion por color: normalizar el valor sospechoso al rango visible
float sospecha = algunCalculo( vUv );
gl_FragColor = vec4( vec3( sospecha * 0.5 + 0.5 ), 1.0 );
// negro = -1, gris medio = 0, blanco = 1. Y si sale negro plano, es NaN.
