final class ModeloUsuario {
  var nombre = "Ada"
}

let compartido = ModeloUsuario()
let perfil = PantallaPerfil(modelo: compartido)
let ajustes = PantallaAjustes(modelo: compartido)

ajustes.guardarNombre("Grace")   // perfil también lo ve, sin enterarse
