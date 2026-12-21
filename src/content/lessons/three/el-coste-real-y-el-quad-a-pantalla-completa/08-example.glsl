// t es la distancia recorrida por el rayo hasta el impacto.
vec3 pImpacto = ro + rd * t;

// A espacio de recorte con las matrices reales de la camara.
vec4 recorte = uProyeccion * uVista * vec4( pImpacto, 1.0 );

// De NDC [-1,1] al rango de profundidad [0,1] de WebGL.
gl_FragDepth = ( recorte.z / recorte.w ) * 0.5 + 0.5;
