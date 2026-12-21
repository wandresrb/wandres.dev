vec3 color = textura.rgb;
float alfa = textura.a;
gl_FragColor = vec4( color * alfa, alfa );        // premultiplicado
