fn decodificarOctaedrica(e : vec2f) -> vec3f {
  var v = vec3f(e.xy, 1.0 - abs(e.x) - abs(e.y));
  let t = max(-v.z, 0.0);
  v = vec3f(
    v.x + select(t, -t, v.x >= 0.0),
    v.y + select(t, -t, v.y >= 0.0),
    v.z,
  );
  return normalize(v);
}

@vertex
fn vs(entrada : EntradaVS) -> SalidaVS {
  var s : SalidaVS;
  s.clip   = camara.viewProj * modelo.matriz * vec4f(entrada.posicion, 1.0);
  s.normal = decodificarOctaedrica(entrada.normalCodificada);
  s.uv     = entrada.uv;
  return s;
}
