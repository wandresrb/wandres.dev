vec3 p = mix( position, aDestino, t );

// sin(PI * t) vale 0 en los extremos y 1 en el medio
float arco = sin( 3.141592653589793 * t );
p += normalize( mix( normal, aNormalDestino, t ) ) * arco * uCurvatura;
