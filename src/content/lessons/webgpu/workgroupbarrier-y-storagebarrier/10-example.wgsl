var<workgroup> cuantos: u32;

@compute @workgroup_size(64)
fn main(@builtin(local_invocation_index) li: u32) {
  if (li == 0u) { cuantos = calcularCuantos(); }

  // Barrera + lectura, y el resultado es uniforme para el analizador.
  let n = workgroupUniformLoad(&cuantos);

  for (var k: u32 = 0u; k < n; k = k + 1u) {
    trabajo(k);
    workgroupBarrier();        // legal: n es uniforme
  }
}
