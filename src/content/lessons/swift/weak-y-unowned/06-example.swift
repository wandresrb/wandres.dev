final class Sesion {
    unowned let usuario: Usuario
    init(usuario: Usuario) { self.usuario = usuario }
    func saludar() { print(usuario.nombre) }   // trampa si el usuario ya murio
}

var sesion: Sesion?
do {
    let u = Usuario(nombre: "Ana")
    sesion = Sesion(usuario: u)
}                 // el usuario muere aqui: nadie mas lo sostiene
sesion?.saludar() // parada inmediata del proceso
