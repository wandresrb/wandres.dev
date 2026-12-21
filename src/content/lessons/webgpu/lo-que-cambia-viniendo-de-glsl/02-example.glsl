// GLSL
void main() {
  gl_Position = uMVP * vec4(aPos, 1.0);
  vColor = aColor;
}
