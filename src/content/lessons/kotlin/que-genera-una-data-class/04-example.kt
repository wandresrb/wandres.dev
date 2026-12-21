class Usuario(val id: Long, val nombre: String, val email: String) {

    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is Usuario) return false
        return id == other.id && nombre == other.nombre && email == other.email
    }

    override fun hashCode(): Int {
        var result = id.hashCode()
        result = 31 * result + nombre.hashCode()
        result = 31 * result + email.hashCode()
        return result
    }

    override fun toString(): String =
        "Usuario(id=$id, nombre=$nombre, email=$email)"

    fun copy(
        id: Long = this.id,
        nombre: String = this.nombre,
        email: String = this.email,
    ): Usuario = Usuario(id, nombre, email)

    operator fun component1(): Long = id
    operator fun component2(): String = nombre
    operator fun component3(): String = email
}
