@fragment
fn fs(entrada : Interpolado, @builtin(front_facing) frontal : bool)
  -> @location(0) vec4<f32> {
  let n = select(-entrada.normal, entrada.normal, frontal);
  // ... iluminar con n ...
}
