struct Esfera {
  centro : vec3<f32>,   // alineacion 16, tamano 12
  radio  : f32,         // encaja en el hueco: la estructura mide 16 bytes justos
};

@group(0) @binding(0) var<uniform>              planos  : array<vec4<f32>, 6>;
@group(0) @binding(1) var<storage, read>        bounds  : array<Esfera>;
@group(0) @binding(2) var<storage, read_write>  visible : array<u32>;

@compute @workgroup_size(64)
fn cull(@builtin(global_invocation_id) gid : vec3<u32>) {
  let i = gid.x;
  // Guardia obligatoria: el dispatch redondea hacia arriba y sobran invocaciones.
  if (i >= arrayLength(&bounds)) {
    return;
  }

  let e = bounds[i];
  var dentro : u32 = 1u;

  for (var k = 0u; k < 6u; k = k + 1u) {
    if (dot(planos[k].xyz, e.centro) + planos[k].w < -e.radio) {
      dentro = 0u;
      break;
    }
  }

  visible[i] = dentro;
}
