var frutas = ["manzana", "pera", "uva"]   // [String]
frutas.append("kiwi")                      // añadir al final
frutas.insert("mango", at: 0)              // insertar en una posición
let primera = frutas[0]                     // acceder por índice
frutas.remove(at: 1)                        // quitar
print(frutas.count)                         // cuántos hay
print(frutas.isEmpty)                       // ¿está vacío?
print(frutas.contains("uva"))               // ¿contiene X?
