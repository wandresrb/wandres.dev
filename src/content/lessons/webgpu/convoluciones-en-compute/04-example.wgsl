// Pasada horizontal: solo el eje X necesita halo.
const T: u32 = 64u;
const R: u32 = 4u;
const LADO: u32 = T + 2u * R;

@group(0) @binding(0) var origen:     texture_2d<f32>;
@group(0) @binding(1) var intermedia: texture_storage_2d<rgba16float, write>;
@group(0) @binding(2) var<uniform> pesos: array<vec4f, 3>;   // 9 pesos 1D

fn peso1D(d: u32) -> f32 { return pesos[d / 4u][d % 4u]; }

var<workgroup> fila: array<vec4f, LADO>;

@compute @workgroup_size(T)
fn horizontal(@builtin(workgroup_id) wid: vec3u,
              @builtin(local_invocation_index) li: u32) {
  let dims = vec2i(textureDimensions(origen));
  let y = i32(wid.y);
  let x0 = i32(wid.x * T) - i32(R);

  var k = li;
  loop {
    if (k >= LADO) { break; }
    let x = clamp(x0 + i32(k), 0, dims.x - 1);
    fila[k] = textureLoad(origen, vec2i(x, y), 0);
    k += T;
  }
  workgroupBarrier();

  var suma = vec4f(0.0);
  for (var d: u32 = 0u; d <= 2u * R; d = d + 1u) {
    suma += fila[li + d] * peso1D(d);
  }

  let x = i32(wid.x * T) + i32(li);
  if (x < dims.x) { textureStore(intermedia, vec2i(x, y), suma); }
}
