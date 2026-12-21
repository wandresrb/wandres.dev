val lista: List<JsString> = listOf("Kotlin", "Wasm").map { it.toJsString() }
val jsArray: JsArray<JsString> = lista.toJsArray()   // copia
val vuelta: List<JsString> = jsArray.toList()        // otra copia
