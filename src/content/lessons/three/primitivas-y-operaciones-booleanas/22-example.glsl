vec3 q = p - clamp( p, -h, h );   // h es el vector de elongacion
float d = sdEsfera( q, 0.3 );     // ahora es una capsula/cajon redondeado
