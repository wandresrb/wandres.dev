struct SalidaOIT {
  @location(0) acumulacion : vec4f,
  @location(1) revelado    : vec4f,
};

@fragment
fn fs(in: VsOut) -> SalidaOIT {
  let color = material(in);          // rgb sin premultiplicar, a = opacidad
  let z = in.pos.z;                  // profundidad del fragmento

  // Peso: mas cerca pesa mas. Los coeficientes son de la familia que propone
  // el articulo original y hay que ajustarlos a la escala de la escena.
  let w = clamp(pow(min(1.0, color.a * 10.0) + 0.01, 3.0)
                * 1e8 * pow(1.0 - z * 0.9, 3.0), 1e-2, 3e3);

  var out : SalidaOIT;
  out.acumulacion = vec4f(color.rgb * color.a, color.a) * w;
  out.revelado    = vec4f(color.a, 0.0, 0.0, 0.0);
  return out;
}
