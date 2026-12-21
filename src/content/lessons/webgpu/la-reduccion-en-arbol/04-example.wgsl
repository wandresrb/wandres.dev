// PEOR: direccionamiento intercalado.
for (var s: u32 = 1u; s < TAM; s <<= 1u) {
  if (li % (2u * s) == 0u) { buf[li] += buf[li + s]; }
  workgroupBarrier();
}
