@group(0) @binding(0) var<storage, read_write> histograma : array<u32, 256>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id : vec3<u32>) {
  let cubeta = calcularCubeta(id.x);
  histograma[cubeta] = histograma[cubeta] + 1u;   // carrera: lectura-modificación-escritura
}
