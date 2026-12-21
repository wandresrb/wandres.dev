// Una rampa de tres colores segun la altura, sin un solo if.
fn colorPorAltura(h : f32) -> vec3f {
  let arena  = vec3f(0.76, 0.70, 0.50);
  let hierba = vec3f(0.25, 0.45, 0.20);
  let roca   = vec3f(0.45, 0.45, 0.47);

  var c = arena;
  c = mix(c, hierba, smoothstep(0.15, 0.25, h));
  c = mix(c, roca,   smoothstep(0.55, 0.70, h));
  return c;
}
