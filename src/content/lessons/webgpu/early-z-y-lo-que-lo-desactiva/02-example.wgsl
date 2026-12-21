// Este shader NO puede aprovechar la escritura temprana de profundidad.
@fragment
fn fs_recortado(in: VsOut) -> @location(0) vec4f {
  let c = textureSample(hoja, muestreador, in.uv);
  if (c.a < 0.5) { discard; }
  return c;
}

// Este si. La misma silueta, resuelta con alpha to coverage en el pipeline
// y sin ninguna instruccion de descarte en el codigo.
@fragment
fn fs_cobertura(in: VsOut) -> @location(0) vec4f {
  return textureSample(hoja, muestreador, in.uv);
}
