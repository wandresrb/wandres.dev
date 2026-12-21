val f: Formateador = FormateadorJson()
println(f::class.simpleName)          // FormateadorJson, el tipo dinamico
println(Formateador::class.simpleName) // Formateador, el tipo estatico
