struct Atractor { centro: vec3f, fuerza: f32 };
@group(0) @binding(2) var<uniform> attrs: array<Atractor, 8>;

fn atractores(pos: vec3f, n: u32) -> vec3f {
  var f = vec3f(0.0);
  for (var k: u32 = 0u; k < n; k = k + 1u) {
    f += atractor(pos, attrs[k].centro, attrs[k].fuerza);
  }
  return f;
}
