var acc: f32 = 0.0;
for (var k: u32 = 0u; k < K; k = k + 1u) {
  acc = acc + f32(a[k]) * f32(b[k]);      // acumulador de 32 bits
}
