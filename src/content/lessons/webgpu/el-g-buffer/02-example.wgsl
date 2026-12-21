@group(0) @binding(0) var gProfundidad: texture_depth_2d;
@group(0) @binding(1) var<uniform> camara: Camara;   // contiene invViewProj: mat4x4f

fn posicionMundo(coord: vec2u, tam: vec2f) -> vec3f {
  let z  = textureLoad(gProfundidad, coord, 0);        // en WebGPU va de 0 a 1
  let uv = (vec2f(coord) + 0.5) / tam;                 // centro del texel

  // uv.y crece hacia abajo en pantalla y hacia arriba en NDC: hay que invertirla
  let ndc = vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, z, 1.0);

  let p = camara.invViewProj * ndc;
  return p.xyz / p.w;
}
