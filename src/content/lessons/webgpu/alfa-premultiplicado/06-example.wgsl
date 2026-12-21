@fragment
fn fs(in: VsOut) -> @location(0) vec4f {
  // Correcto: la textura ya esta premultiplicada, el color por instancia no.
  let tex = textureSample(sprite, muestreador, in.uv);
  let tinte = in.color.rgb * in.color.a;   // premultiplicamos el tinte
  return vec4f(tex.rgb * tinte, tex.a * in.color.a);
}
