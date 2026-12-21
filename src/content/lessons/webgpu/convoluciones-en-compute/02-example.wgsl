const T: u32 = 16u;
const R: u32 = 2u;
const LADO: u32 = T + 2u * R;      // 20

@group(0) @binding(0) var origen:  texture_2d<f32>;
@group(0) @binding(1) var destino: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(2) var<uniform> nucleo: array<vec4f, 7>;   // 25 pesos

var<workgroup> tile: array<vec4f, LADO * LADO>;

@compute @workgroup_size(T, T)
fn convolucion(@builtin(workgroup_id)        wid: vec3u,
               @builtin(local_invocation_id) lid: vec3u,
               @builtin(local_invocation_index) li: u32) {
  let dims = vec2i(textureDimensions(origen));
  let esquina = vec2i(wid.xy) * i32(T) - vec2i(i32(R));

  // 256 invocaciones cargan 400 pixeles: bucle con zancada.
  var k = li;
  loop {
    if (k >= LADO * LADO) { break; }
    let p = esquina + vec2i(i32(k % LADO), i32(k / LADO));
    let q = clamp(p, vec2i(0), dims - vec2i(1));   // repetir el borde
    tile[k] = textureLoad(origen, q, 0);
    k += T * T;
  }
  workgroupBarrier();

  var suma = vec4f(0.0);
  for (var dy: u32 = 0u; dy <= 2u * R; dy = dy + 1u) {
    for (var dx: u32 = 0u; dx <= 2u * R; dx = dx + 1u) {
      let idx = dy * (2u * R + 1u) + dx;
      let peso = nucleo[idx / 4u][idx % 4u];
      suma += tile[(lid.y + dy) * LADO + (lid.x + dx)] * peso;
    }
  }

  let salida = vec2i(wid.xy) * i32(T) + vec2i(lid.xy);
  if (salida.x < dims.x && salida.y < dims.y) {
    textureStore(destino, salida, suma);
  }
}
