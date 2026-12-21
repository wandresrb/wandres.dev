// Imperativa: cada caso es una orden
enum Action {
  case cargarDatos
  case guardar
  case mostrarAlerta(String)
  case navegarADetalle(Articulo.ID)
}

// Declarativa: cada caso es un hecho
enum Action {
  case alAparecer
  case guardarPulsado
  case guardadoFallo(String)
  case filaPulsada(Articulo.ID)
}
