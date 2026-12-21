@fragment
fn fs(entrada : Entrada) -> @location(0) vec4f {
  let celda = fract(entrada.mundoXZ);           // coordenadas dentro de la celda
  let d = min(min(celda.x, celda.y), min(1.0 - celda.x, 1.0 - celda.y));
  let w = fwidth(d);
  let linea = 1.0 - smoothstep(0.0, w * 1.5, d);
  return vec4f(vec3f(linea), 1.0);
}
