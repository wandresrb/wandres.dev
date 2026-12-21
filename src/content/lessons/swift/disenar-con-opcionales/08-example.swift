// Antes: dos opcionales que solo tienen sentido juntos.
struct Cuenta { var correo: String?; var verificadoEn: Date? }

// Después: los estados que existen de verdad, y ninguno más.
enum Correo {
    case ninguno
    case sinVerificar(String)
    case verificado(direccion: String, fecha: Date)
}
