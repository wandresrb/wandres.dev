@Model
class Tarea {
    var titulo: String
    var completada = false
    var prioridad: Int = 0     // campo nuevo con default → migración automática
}
