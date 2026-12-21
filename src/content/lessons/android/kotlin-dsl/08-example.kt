// Groovy                     ->  Kotlin DSL
// compileSdk 36              ->  compileSdk = 36            (propiedad)
// implementation 'g:a:1.0'   ->  implementation("g:a:1.0")  (metodo)
// def x = 1                  ->  val x = 1

// Tareas: registro perezoso y tipado
tasks.register<Copy>("copiarNotas") {
    from(layout.projectDirectory.dir("notas"))
    into(layout.buildDirectory.dir("notas"))
}

// Propiedades del proyecto y del entorno, sin romper la cache de configuracion
val esCi: Boolean = providers.environmentVariable("CI").isPresent
val sabor: String = providers.gradleProperty("saborPorDefecto").getOrElse("dev")
