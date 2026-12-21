vec3 p = position;
p.z += sin( p.x * 4.0 + uTiempo ) * 0.1;
gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
