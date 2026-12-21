enable f16;

fn mezclaBarata(a : vec4h, b : vec4h, t : f16) -> vec4h {
  return mix(a, b, vec4h(t));
}
