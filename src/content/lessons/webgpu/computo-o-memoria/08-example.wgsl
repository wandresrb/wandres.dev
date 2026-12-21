override CALCULO: bool = true;
override PASOS: u32 = 96u;
override MIP_FORZADO: f32 = 0.0;
override TAM_GRUPO: u32 = 64u;

@compute @workgroup_size(TAM_GRUPO)
fn principal(@builtin(global_invocation_id) gid: vec3u) {
  // ...
}
