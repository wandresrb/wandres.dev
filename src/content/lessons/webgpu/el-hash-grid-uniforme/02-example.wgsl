struct Rejilla {
  origen:  vec3f,      // esquina minima del dominio
  celda:   f32,        // lado de la celda, igual al radio de interaccion
  dims:    vec3u,      // numero de celdas en cada eje
  total:   u32,        // dims.x * dims.y * dims.z
};
@group(0) @binding(0) var<uniform> g: Rejilla;

fn coordCelda(pos: vec3f) -> vec3i {
  return vec3i(floor((pos - g.origen) / g.celda));
}

fn indiceCelda(c: vec3i) -> u32 {
  // Saturar en vez de descartar: una particula que se escapa acaba
  // en la celda del borde en lugar de corromper el indice.
  let d = vec3i(g.dims);
  let s = clamp(c, vec3i(0), d - vec3i(1));
  return u32(s.x) + u32(s.y) * g.dims.x + u32(s.z) * g.dims.x * g.dims.y;
}
