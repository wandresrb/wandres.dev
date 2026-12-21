@group(0) @binding(1) var<uniform> invViewProj : mat4x4<f32>;

fn generarRayoMatriz(uv: vec2<f32>) -> Rayo {
  let ndc = vec2<f32>(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);

  let hCerca = invViewProj * vec4<f32>(ndc, 0.0, 1.0);   // z = 0 -> plano cercano
  let hLejos = invViewProj * vec4<f32>(ndc, 1.0, 1.0);   // z = 1 -> plano lejano

  let pCerca = hCerca.xyz / hCerca.w;
  let pLejos = hLejos.xyz / hLejos.w;

  return Rayo(pCerca, normalize(pLejos - pCerca));
}
