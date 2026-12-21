// Desplazamiento de vertices leyendo un mapa de alturas: nivel explicito.
@vertex
fn vs(@location(0) p : vec3f, @location(1) uv : vec2f) -> @builtin(position) vec4f {
  let h = textureSampleLevel(alturas, muestreo, uv, 0.0).r;
  return camara.viewProj * vec4f(p.x, h * escala, p.z, 1.0);
}
