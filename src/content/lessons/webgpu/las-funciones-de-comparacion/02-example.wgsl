struct VsOut {
  @builtin(position) pos: vec4f,
  @location(0) dir: vec3f,
}

@vertex
fn vs(@builtin(vertex_index) i: u32) -> VsOut {
  // Triangulo que cubre toda la pantalla: (-1,-1), (3,-1), (-1,3).
  let xy = vec2f(f32((i << 1u) & 2u) * 2.0 - 1.0, f32(i & 2u) * 2.0 - 1.0);
  var out: VsOut;
  // z = w hace que z_ndc valga exactamente 1.0 tras la division.
  out.pos = vec4f(xy, 1.0, 1.0);
  // Direccion del rayo, reconstruida con la inversa de vista-proyeccion.
  let mundo = camara.invViewProj * vec4f(xy, 1.0, 1.0);
  out.dir = normalize(mundo.xyz / mundo.w - camara.pos);
  return out;
}

@fragment
fn fs(in: VsOut) -> @location(0) vec4f {
  return textureSample(cielo, muestreador, in.dir);
}
