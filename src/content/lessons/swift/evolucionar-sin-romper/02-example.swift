// Rompe la fuente: el llamador debe cambiar
- func buscar(_ t: String) -> [R]
+ func buscar(texto t: String) -> [R]

// Compatible en fuente, rompe el binario sin evolucion activada
struct Config { let color: Color; let tamano: Int
+                var margen: Int = 0 }

// Compila, enlaza y cambia el comportamiento
- func buscar(_ t: String, sensible: Bool = false)
+ func buscar(_ t: String, sensible: Bool = true)
