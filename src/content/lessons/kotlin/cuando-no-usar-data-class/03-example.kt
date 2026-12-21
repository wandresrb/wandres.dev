// BIEN: la identidad la define el identificador
class Usuario(val id: Long, val email: String) {
    override fun equals(other: Any?): Boolean = other is Usuario && other.id == id
    override fun hashCode(): Int = id.hashCode()
    override fun toString(): String = "Usuario(id=$id)"
}
