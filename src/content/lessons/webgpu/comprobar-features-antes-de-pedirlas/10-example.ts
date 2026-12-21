function fuenteDelKernel(cap: Capacidades): string {
  const escalar = cap.mediaPrecision ? 'f16' : 'f32';
  const cabecera = cap.mediaPrecision ? 'enable f16;\n' : '';
  return `${cabecera}
@group(0) @binding(0) var<storage, read_write> pesos: array<${escalar}>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&pesos)) { return; }
  pesos[i] = pesos[i] * ${escalar}(0.5);
}`;
}
