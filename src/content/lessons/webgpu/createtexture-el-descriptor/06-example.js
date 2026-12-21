function mipsMaximos(ancho, alto, profundidad = 1) {
  return 1 + Math.floor(Math.log2(Math.max(ancho, alto, profundidad)));
}
mipsMaximos(1024, 1024);  // 11: 1024, 512, 256, 128, 64, 32, 16, 8, 4, 2, 1
mipsMaximos(1024, 256);   // 11: la dimensión mayor manda
mipsMaximos(300, 200);    // 9
