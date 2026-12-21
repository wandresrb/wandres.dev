fn signoNoCero(v: vec2f) -> vec2f {
  return select(vec2f(-1.0), vec2f(1.0), v >= vec2f(0.0));
}

fn plegar(v: vec2f) -> vec2f {
  return (1.0 - abs(v.yx)) * signoNoCero(v);
}

fn codificarOct(n: vec3f) -> vec2f {
  var p = n.xy * (1.0 / (abs(n.x) + abs(n.y) + abs(n.z)));
  if (n.z < 0.0) { p = plegar(p); }
  return p;                       // queda en el rango de -1 a 1
}

fn decodificarOct(e: vec2f) -> vec3f {
  var n = vec3f(e.x, e.y, 1.0 - abs(e.x) - abs(e.y));
  if (n.z < 0.0) { n = vec3f(plegar(n.xy), n.z); }
  return normalize(n);
}
