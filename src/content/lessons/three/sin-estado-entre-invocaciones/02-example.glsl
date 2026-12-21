// Esto NO es un contador global. Es una variable local a cada invocacion.
float contador = 0.0;

void main() {
  contador += 1.0;   // siempre vale 1.0 al terminar. Siempre.
  ...
}
