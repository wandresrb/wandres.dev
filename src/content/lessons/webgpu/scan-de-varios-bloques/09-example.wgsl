// Kernel 3: dispersar. destino[posicion[i]] = fuente[i] si sobrevive.
@group(0) @binding(1) var<storage, read>       fuente:   array<Particula>;
@group(0) @binding(2) var<storage, read>       bandera:  array<u32>;
@group(0) @binding(3) var<storage, read>       posicion: array<u32>;   // scan exclusivo
@group(0) @binding(4) var<storage, read_write> destino:  array<Particula>;
@group(0) @binding(5) var<storage, read_write> total:    array<u32>;

@compute @workgroup_size(256)
fn dispersar(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= params.conteo) { return; }
  if (bandera[i] == 1u) {
    destino[posicion[i]] = fuente[i];
  }
  // La ultima invocacion deja escrito cuantos sobrevivieron.
  if (i == params.conteo - 1u) {
    total[0] = posicion[i] + bandera[i];
  }
}
