// Vertex
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosicionVista;

void main() {
  vUv = uv;
  vNormal = normalMatrix * normal;          // ojo: sin normalizar aqui
  vec4 posicionVista = modelViewMatrix * vec4( position, 1.0 );
  vPosicionVista = posicionVista.xyz;
  gl_Position = projectionMatrix * posicionVista;
}
