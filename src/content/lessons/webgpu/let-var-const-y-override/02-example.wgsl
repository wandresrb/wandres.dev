const GRAVEDAD : f32 = 9.81;              // literal en el codigo generado
override PASOS : u32 = 4u;                // decidido al crear el pipeline

@compute @workgroup_size(64)
fn cs(@builtin(global_invocation_id) id : vec3u) {
  let i = id.x;                           // inmutable, calculado en ejecucion
  var acumulado = vec3f(0.0);             // mutable, tiene direccion

  for (var k = 0u; k < PASOS; k = k + 1u) {
    acumulado = acumulado + vec3f(0.0, -GRAVEDAD, 0.0);
  }
  velocidades[i] = acumulado;
}
