type Cuenta = { saldo: number; movimientos: number; abierta: boolean }

const inicial: Cuenta = { saldo: 0, movimientos: 0, abierta: false }

// Reductor puro: sin reloj, sin red, sin azar. Solo estado mas evento.
function aplicar(estado: Cuenta, e: Evento): Cuenta {
  switch (e.tipo) {
    case 'CuentaAbierta':
      return { saldo: e.saldoInicial, movimientos: 0, abierta: true }
    case 'DineroRetirado':
      return { ...estado, saldo: estado.saldo - e.cantidad, movimientos: estado.movimientos + 1 }
    case 'DineroIngresado':
      return { ...estado, saldo: estado.saldo + e.cantidad, movimientos: estado.movimientos + 1 }
  }
}

const proyectar = (eventos: readonly Evento[]) => eventos.reduce(aplicar, inicial)
