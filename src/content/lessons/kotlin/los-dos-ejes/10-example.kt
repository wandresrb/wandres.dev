val puerto: Int = config.apply { timeout = 30 }.puerto   // sigue siendo Config
val cifra:  Int = config.run { timeout }                 // ya es Int
val texto: String? = quizaNulo?.let { it.trim() }        // se apaga si es nulo
