var edades = ["Ana": 30, "Luis": 25]   // [String: Int]
edades["Marta"] = 28                    // añadir o actualizar
let edadAna = edades["Ana"]             // Int? (opcional: la clave podría no existir)
edades["Luis"] = nil                    // eliminar
print(edades.count)
