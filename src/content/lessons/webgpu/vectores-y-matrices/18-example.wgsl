fn inversaAfin(m : mat4x4f) -> mat4x4f {
  let lineal = mat3x3f(m[0].xyz, m[1].xyz, m[2].xyz);
  let invLineal = inversa3x3(lineal);
  let t = -(invLineal * m[3].xyz);
  return mat4x4f(
    vec4f(invLineal[0], 0.0),
    vec4f(invLineal[1], 0.0),
    vec4f(invLineal[2], 0.0),
    vec4f(t, 1.0),
  );
}
