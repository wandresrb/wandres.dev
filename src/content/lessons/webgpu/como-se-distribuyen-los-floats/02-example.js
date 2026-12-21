// signo: 1 bit. exponente: 8 bits, sesgado por 127. mantisa: 23 bits.
function reconstruir(signo, exponente, mantisa) {
  return (-1) ** signo * (1 + mantisa / 2 ** 23) * 2 ** (exponente - 127);
}
reconstruir(0, 130, 0x200000);   // 10
