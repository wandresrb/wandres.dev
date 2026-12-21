const BANCOS: u32 = 32u;                       // suposicion razonable
fn pad(i: u32) -> u32 { return i + i / BANCOS; }

// El array necesita hueco para el relleno.
var<workgroup> buf: array<f32, N + N / BANCOS>;

// Y todos los accesos pasan por pad():
if (li < d) {
  let ai = pad(offset * (2u * li + 1u) - 1u);
  let bi = pad(offset * (2u * li + 2u) - 1u);
  buf[bi] = comb(buf[ai], buf[bi]);
}
