struct Depuracion {
  escritos: atomic<u32>,
  ranuras: array<vec4f, 1024>,
}
@group(3) @binding(0) var<storage, read_write> depuracion: Depuracion;

fn volcar(valor: vec4f) {
  let i = atomicAdd(&depuracion.escritos, 1u);
  if (i < 1024u) {
    depuracion.ranuras[i] = valor;
  }
}

@compute @workgroup_size(64)
fn principal(@builtin(global_invocation_id) gid: vec3u) {
  let velocidad = integrar(gid.x);

  // Solo una invocación de cada mil: 1024 ranuras se llenan enseguida.
  if (gid.x % 1000u == 0u) {
    volcar(vec4f(velocidad, f32(gid.x)));
  }
}
