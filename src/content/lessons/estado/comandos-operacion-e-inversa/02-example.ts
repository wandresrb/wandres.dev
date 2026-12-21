type Comando<S> = {
  nombre: string             // etiqueta semantica, util en la UI y en logs
  aplicar: (s: S) => S
  revertir: (s: S) => S
}

// Ley de ida y vuelta que todo comando debe cumplir:
//   revertir(aplicar(s)) equivale a s, para todo s valido
