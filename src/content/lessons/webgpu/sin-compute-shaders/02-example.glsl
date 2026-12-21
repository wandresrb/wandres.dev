// WebGL2: integrar posiciones de particulas guardadas en una textura.
#version 300 es
precision highp float;
uniform sampler2D posiciones;
uniform sampler2D velocidades;
uniform float dt;
out vec4 salida;

void main() {
  ivec2 celda = ivec2(gl_FragCoord.xy);
  vec3 p = texelFetch(posiciones, celda, 0).xyz;
  vec3 v = texelFetch(velocidades, celda, 0).xyz;
  salida = vec4(p + v * dt, 1.0);
}
