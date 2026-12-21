struct SalidaG {
  @location(0) albedo    : vec4f,
  @location(1) normal    : vec4f,
  @location(2) idObjeto  : vec4u,   // formato entero: la salida es u32
};

@fragment
fn fs(in: VsOut) -> SalidaG {
  var out : SalidaG;
  out.albedo   = vec4f(muestrearAlbedo(in.uv), material.rugosidad);
  out.normal   = vec4f(normalize(in.normalMundo) * 0.5 + 0.5, 0.0);
  out.idObjeto = vec4u(objeto.id, 0u, 0u, 0u);
  return out;
}
