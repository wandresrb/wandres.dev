struct Particula {
  posicion : vec4f,
  velocidad : vec4f,
};

// Vista tipada: la usa el shader de simulacion.
@group(0) @binding(0) var<storage, read_write> particulas : array<Particula>;

// Vista cruda del mismo buffer: la usa el shader que lo pone a cero.
@group(0) @binding(0) var<storage, read_write> crudo : array<vec4f>;

@compute @workgroup_size(64)
fn simular(@builtin(global_invocation_id) id : vec3u) {
  particulas[id.x].posicion += particulas[id.x].velocidad;   // solo usa 'particulas'
}

@compute @workgroup_size(64)
fn limpiar(@builtin(global_invocation_id) id : vec3u) {
  crudo[id.x] = vec4f(0.0);                                  // solo usa 'crudo'
}
