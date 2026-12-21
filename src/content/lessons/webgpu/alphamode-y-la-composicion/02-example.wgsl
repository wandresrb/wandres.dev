@fragment
fn fs(entrada: Salida) -> @location(0) vec4f {
  let color = calcularColor(entrada);   // rgb sin premultiplicar
  let a = calcularAlfa(entrada);
  return vec4f(color * a, a);           // premultiplicado
}
