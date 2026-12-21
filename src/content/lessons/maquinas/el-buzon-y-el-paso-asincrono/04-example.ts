// Turno partido: el aislamiento desaparece en la linea del await.
async function manejarMal(mensaje: Mensaje) {
  const saldo = this.saldo              // lectura en el turno A
  const ok = await this.pasarela.cobrar(mensaje.importe) // el turno A TERMINA aqui
  if (ok) this.saldo = saldo - mensaje.importe // escritura en el turno B, con saldo rancio
}
