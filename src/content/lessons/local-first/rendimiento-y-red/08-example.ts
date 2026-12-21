// Identidad de una operacion generable sin coordinacion.
type IdOperacion = {
  replica: string;   // identificador estable del dispositivo
  contador: number;  // monotono dentro de esa replica
};

// Orden total determinista: causalidad primero, desempate estable despues.
function comparar(a: IdOperacion, b: IdOperacion): number {
  if (a.contador !== b.contador) return a.contador - b.contador;
  return a.replica < b.replica ? -1 : 1;
}
