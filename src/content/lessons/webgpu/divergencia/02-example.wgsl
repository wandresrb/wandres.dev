// Si en un subgrupo hay invocaciones con x > 0 y otras con x <= 0:
if (x > 0.0) {
  a = caro1();     // se ejecuta con las de x <= 0 enmascaradas
} else {
  a = caro2();     // se ejecuta con las de x > 0 enmascaradas
}
// tiempo total = coste(caro1) + coste(caro2)
