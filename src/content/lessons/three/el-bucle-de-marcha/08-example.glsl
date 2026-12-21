uniform vec3 uCamPos;
uniform mat4 uCamMundo;      // camera.matrixWorld
uniform float uTanFovMedio;  // tan( MathUtils.degToRad( camera.fov ) * 0.5 )
uniform float uAspecto;

void main() {
  vec2 p = ( vUv - 0.5 ) * 2.0;
  p.x *= uAspecto;

  vec3 dirCam = normalize( vec3( p * uTanFovMedio, -1.0 ) );
  vec3 rd = normalize( mat3( uCamMundo ) * dirCam );
  vec3 ro = uCamPos;

  float t = marchar( ro, rd );
  // ...
}
