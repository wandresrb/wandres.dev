func repetir(_ accion: @autoclosure () -> Void, veces n: Int) {
  for _ in 0..<n { accion() }
}

var contador = 0
repetir(contador += 1, veces: 3)   // contador vale 3
