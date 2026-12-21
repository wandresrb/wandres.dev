// MAL. No hagas esto.
@vertex
fn vs(@location(0) p : vec3f) -> @builtin(position) vec4f {
  let clip = camara.viewProj * vec4f(p, 1.0);
  return vec4f(clip.xyz / clip.w, 1.0);     // ya dividido: w = 1
}
