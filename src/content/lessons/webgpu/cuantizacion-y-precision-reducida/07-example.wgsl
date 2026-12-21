// Sin la caracteristica f16: dos valores de media precision por u32.
@group(0) @binding(0) var<storage, read> comprimido: array<u32>;

fn leer(i: u32) -> f32 {
  let par = unpack2x16float(comprimido[i / 2u]);
  return select(par.x, par.y, (i & 1u) == 1u);
}
