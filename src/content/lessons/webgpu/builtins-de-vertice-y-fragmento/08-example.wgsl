@fragment
fn fs(@builtin(position) frag : vec4f) -> @location(0) vec4f {
  let profundidadLineal = 1.0 / frag.w;     // distancia en unidades de vista
  let niebla = 1.0 - exp(-profundidadLineal * 0.02);
  return vec4f(vec3f(niebla), 1.0);
}
