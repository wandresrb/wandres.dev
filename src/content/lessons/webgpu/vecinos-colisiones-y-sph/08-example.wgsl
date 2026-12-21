@group(0) @binding(4) var<storage, read_write> densidad: array<f32>;
@group(0) @binding(5) var<storage, read_write> presion:  array<f32>;

@compute @workgroup_size(64)
fn calcularDensidad(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= p.conteo) { return; }
  let pos = parts[i].pos;

  var rho = 0.0;
  // ... bucle de 27 celdas ...
  //     rho += MASA * poly6(dd);
  // la propia particula tambien contribuye:
  rho += MASA * poly6(0.0);

  densidad[i] = rho;
  presion[i]  = RIGIDEZ * (rho - RHO0);
}
