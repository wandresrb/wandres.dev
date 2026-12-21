override NUM_LUCES      : u32  = 4u;
override USA_NORMAL_MAP : bool = true;
override USA_SOMBRAS    : bool = true;

@fragment
fn fs(e : EntradaFS) -> @location(0) vec4f {
  var n = normalize(e.normal);

  if USA_NORMAL_MAP {
    let tn = textureSample(mapaNormal, muestreo, e.uv).xyz * 2.0 - 1.0;
    let tbn = mat3x3f(normalize(e.tangente), normalize(e.bitangente), n);
    n = normalize(tbn * tn);
  }

  let v = normalize(camara.posicion - e.mundo);
  var acumulado = vec3f(0.0);

  for (var i = 0u; i < NUM_LUCES; i = i + 1u) {
    let luz = luces[i];
    var visibilidad = 1.0;

    if USA_SOMBRAS {
      let coord = luz.matrizSombra * vec4f(e.mundo, 1.0);
      let uv = coord.xy / coord.w * 0.5 + 0.5;
      visibilidad = textureSampleCompare(mapaSombra, cmpSombra, uv, coord.z / coord.w - 0.001);
    }

    acumulado += brdf(n, v, luz) * visibilidad;
  }

  return vec4f(acumulado, 1.0);
}
