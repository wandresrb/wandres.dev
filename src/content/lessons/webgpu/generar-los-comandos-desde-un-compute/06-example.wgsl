@vertex
fn vs(
  @location(0) posLocal : vec3f,
  @builtin(instance_index) ii : u32,
) -> Salida {
  // Un acceso de mas, y a cambio firstInstance se queda en cero.
  let indiceReal = compactada[baseDelLote + ii];
  let obj = objetos[indiceReal];

  var s : Salida;
  s.pos = camara.viewProj * obj.modelo * vec4f(posLocal, 1.0);
  return s;
}
