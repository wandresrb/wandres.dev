// Entrega explícita: hay un dueño y hay una cadena de custodia
let sesion = Shared(value: Sesion())
state.perfil = Perfil.State(sesion: sesion)

// Invocación por clave: cualquiera, desde cualquier sitio, sin permiso
@Shared(.inMemory("sesion")) var sesion: Sesion = Sesion()
