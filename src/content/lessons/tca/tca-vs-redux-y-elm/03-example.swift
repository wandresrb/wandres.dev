// El agotamiento es del lenguaje, y el emparejamiento llega hasta la carga util
enum Accion {
  case buscar(texto: String)
  case respuesta(Result<[Item], any Error>)
}

switch accion {
case .buscar(let texto) where texto.count > 2: ...
case .respuesta(.success(let items)): ...
}
