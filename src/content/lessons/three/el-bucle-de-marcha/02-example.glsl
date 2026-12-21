#define MAX_STEPS 128
#define MAX_DIST  100.0
#define SURF_EPS  0.0005

// Devuelve la distancia recorrida, o MAX_DIST si no ha chocado.
float marchar( vec3 ro, vec3 rd ) {

  float t = 0.0;

  for ( int i = 0; i < MAX_STEPS; i++ ) {

    vec3 p = ro + rd * t;
    float d = mapa( p );          // la SDF de toda la escena

    if ( d < SURF_EPS ) break;    // hemos llegado
    if ( t > MAX_DIST ) break;    // nos hemos ido

    t += d;

  }

  return t;

}
