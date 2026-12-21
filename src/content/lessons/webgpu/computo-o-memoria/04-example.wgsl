override CALCULO: bool = true;

@fragment
fn fs(entrada: Interpolado) -> @location(0) vec4f {
  // Las lecturas se hacen SIEMPRE, fuera de la rama.
  let albedo    = textureSample(texAlbedo,    muestreador, entrada.uv);
  let normalTex = textureSample(texNormal,    muestreador, entrada.uv);
  let orm       = textureSample(texRugosidad, muestreador, entrada.uv);

  if (CALCULO) {
    let n = normalizar_tangente(normalTex.xyz, entrada.tbn);
    let color = pbr(albedo.rgb, n, entrada.vista, orm.g, orm.b);
    return vec4f(color, albedo.a);
  }

  // Barato, pero depende de las tres lecturas: no se puede eliminar nada.
  return vec4f(albedo.rgb + normalTex.rgb + orm.rgb, albedo.a);
}
