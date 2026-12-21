class Repositorio                    // final: nadie puede heredar de aqui
// class Cache : Repositorio()       // error: Repositorio es final

open class Servicio {                // ahora si es heredable
    fun cerrar() {}                  // pero este miembro sigue siendo final
    open fun ejecutar() {}           // este si se puede sobrescribir
}
