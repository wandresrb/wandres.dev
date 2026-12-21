class AuditorConsola(override val origen: String) : Auditor {
    override fun registrar(evento: String) = println(evento)
    // El compilador añadía aquí un registrarConSello que llamaba a
    // Auditor.DefaultImpls.registrarConSello(this, evento)
}
