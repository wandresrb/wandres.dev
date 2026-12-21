struct Gbuffer {
  @location(0) datos : vec4u,
};

@fragment
fn fs(entrada : Entrada) -> Gbuffer {
  var s : Gbuffer;
  s.datos.x = pack4x8unorm(vec4f(albedo, 0.0));       // color base
  s.datos.y = pack2x16snorm(normalOctaedrica);        // normal en 32 bits
  s.datos.z = pack4x8unorm(vec4f(rugosidad, metalico, oclusion, 0.0));
  s.datos.w = bitcast<u32>(profundidadLineal);
  return s;
}
