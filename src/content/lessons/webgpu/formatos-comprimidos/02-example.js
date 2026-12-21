function bytesDeNivel(ancho, alto, bloqueX, bloqueY, bytesPorBloque) {
  return Math.ceil(ancho / bloqueX) * Math.ceil(alto / bloqueY) * bytesPorBloque;
}
// 2048×2048 en bc7: 512 × 512 × 16 = 4 MiB, frente a 16 MiB sin comprimir.
bytesDeNivel(2048, 2048, 4, 4, 16);
