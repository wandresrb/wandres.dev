class Servicio(private val nombre: String) {

    fun registrarFragil(registro: MutableList<Runnable>) {
        registro.add(Runnable { println(nombre) })     // captura this: retiene el Servicio
    }

    fun registrarSeguro(registro: MutableList<Runnable>) {
        val copia = nombre                              // se captura el valor, no el objeto
        registro.add(Runnable { println(copia) })
    }
}
