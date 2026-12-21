@group(0) @binding(2) var<storage, read> objetos : array<Objeto>;

@vertex
fn vs(@builtin(instance_index) inst : u32, entrada : Vertice) -> Salida {
  let m = objetos[inst].modelo;
  // ...
}
