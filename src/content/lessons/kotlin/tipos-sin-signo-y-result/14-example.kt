import kotlin.uuid.Uuid

val id: Uuid = Uuid.random()
val texto: String = id.toHexDashString()
val vuelta: Uuid = Uuid.parse(texto)
