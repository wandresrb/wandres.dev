@group(1) @binding(0) var<storage, read> luces:   array<Luz>;
@group(1) @binding(1) var<storage, read> rangos:  array<vec2u>;
@group(1) @binding(2) var<storage, read> indices: array<u32>;
@group(1) @binding(3) var<uniform>       u:       ParametrosCluster;
// u contiene tamTile: vec2f, dims: vec3u, escalaZ: f32, sesgoZ: f32

fn indiceDeCluster(posPantalla: vec2f, zVista: f32) -> u32 {
  let tile = vec2u(posPantalla / u.tamTile);
  let s    = u32(clamp(log(zVista) * u.escalaZ + u.sesgoZ,
                       0.0, f32(u.dims.z - 1u)));
  return tile.x + u.dims.x * (tile.y + u.dims.y * s);
}

@fragment
fn fs_pbr(e: Varyings) -> @location(0) vec4f {
  let zVista = -e.posVista.z;                        // profundidad positiva
  let rango  = rangos[indiceDeCluster(e.posicion.xy, zVista)];

  let n = normalize(e.normalMundo);
  let v = normalize(camara.posicion - e.posMundo);
  var acumulado = vec3f(0.0);

  for (var i = 0u; i < rango.y; i = i + 1u) {
    let luz = luces[indices[rango.x + i]];
    acumulado = acumulado + contribucion(luz, e.posMundo, n, v);
  }

  return vec4f(acumulado, 1.0);
}
