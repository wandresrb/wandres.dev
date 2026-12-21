// limpiar.main.kts
@file:DependsOn("com.squareup.okio:okio:3.9.0")

import java.io.File

val raiz = File(args.firstOrNull() ?: ".")
raiz.walkTopDown()
    .filter { it.isFile && it.extension == "tmp" }
    .forEach { println("borrando ${it.path}"); it.delete() }
