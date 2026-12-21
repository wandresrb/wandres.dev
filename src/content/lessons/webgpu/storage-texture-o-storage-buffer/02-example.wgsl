// Pass 1: dispersión con acumulación. Necesita atómicos -> buffer.
@group(0) @binding(0) var<storage, read_write> acumulador : array<atomic<u32>>;
@group(0) @binding(1) var<uniform> dims : vec2<u32>;

@compute @workgroup_size(64)
fn acumular(@builtin(global_invocation_id) id : vec3<u32>) {
  let p = calcularPosicion(id.x);            // posición arbitraria en pantalla
  if (any(p >= dims)) { return; }
  atomicAdd(&acumulador[p.y * dims.x + p.x], 1u);
}
