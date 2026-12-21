type Comando = { tipo: 'RetirarDinero'; cuenta: string; cantidad: number }

// Lado escritura: decide contra el estado autoritativo, no contra la vista
function decidir(estado: Cuenta, c: Comando): Evento[] {
  if (!estado.abierta) throw new Error('cuenta cerrada')
  if (c.cantidad > estado.saldo) throw new Error('saldo insuficiente')
  return [{ tipo: 'DineroRetirado', cantidad: c.cantidad, en: new Date().toISOString() }]
}

// Lado lectura: tabla plana, desnormalizada, hecha para una pantalla concreta
type VistaCuenta = { cuenta: string; saldo: number; titular: string; ultimoMovimiento: string }
