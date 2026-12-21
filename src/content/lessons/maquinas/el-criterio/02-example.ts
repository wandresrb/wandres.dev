// El criterio, hecho explicito: contar senales y elegir el peldano minimo.
type Senales = {
  modosExcluyentes: boolean
  reglasDeTransicion: boolean
  asincroniaConReglas: boolean
  creceraEnEstados: boolean
}

function recomendar(s: Senales): 'useState' | 'enum' | 'fsm' | 'xstate' {
  if (!s.modosExcluyentes) return 'useState'
  if (!s.reglasDeTransicion) return 'enum'
  if (s.asincroniaConReglas || s.creceraEnEstados) return 'xstate'
  return 'fsm'
}
