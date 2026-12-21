// Lo que escribiste
@Inyectable class Servicio(private val repo: Repo)

// Lo que aparece en la traza cuando algo falla al arrancar
// at com.ejemplo.Servicio_Factory.get(Servicio_Factory.kt:31)
// at com.ejemplo.Componente_Impl.servicio(Componente_Impl.kt:118)
// Ninguno de esos dos ficheros existe en el editor
