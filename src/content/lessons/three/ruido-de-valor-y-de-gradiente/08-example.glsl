// Barato: el patron se desplaza, no evoluciona
float n = ruidoGradiente( p + vec2( uTiempo * 0.2, 0.0 ) );

// Caro pero correcto: el patron cambia de forma
float n = ruidoGradiente3D( vec3( p, uTiempo * 0.2 ) );
