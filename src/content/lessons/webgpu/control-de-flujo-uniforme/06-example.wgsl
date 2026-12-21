@fragment
fn fs(entrada : Entrada) -> @location(0) vec4f {
  // Las derivadas se calculan donde el flujo SI es uniforme.
  let ddx = dpdx(entrada.uv);
  let ddy = dpdy(entrada.uv);

  if entrada.uv.x > 0.5 {
    return textureSampleGrad(albedo, muestreo, entrada.uv, ddx, ddy);
  }
  return vec4f(0.0, 0.0, 0.0, 1.0);
}
