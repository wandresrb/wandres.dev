vec4 mundo = modelMatrix * vec4( position, 1.0 );
mundo.y += sin( mundo.x * 4.0 + uTiempo ) * 0.1;
gl_Position = projectionMatrix * viewMatrix * mundo;
