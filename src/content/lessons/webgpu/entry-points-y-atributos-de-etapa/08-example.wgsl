struct SalidaVS {
  @builtin(position) clip   : vec4f,
  @location(0)       uv     : vec2f,
  @location(1)       normal : vec3f,
};

// El fragment declara solo lo que usa, en el orden que quiere.
struct EntradaFS {
  @location(1) n : vec3f,
  @location(0) coordenadas : vec2f,
};

@fragment
fn fs(entrada : EntradaFS) -> @location(0) vec4f {
  return vec4f(normalize(entrada.n) * 0.5 + 0.5, 1.0);
}
