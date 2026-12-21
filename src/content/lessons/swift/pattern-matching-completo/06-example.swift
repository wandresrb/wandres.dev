struct Prefijo { let texto: String }

func ~= (patron: Prefijo, valor: String) -> Bool {
    valor.hasPrefix(patron.texto)
}

switch ruta {
case Prefijo(texto: "/api/"):    manejarAPI()
case Prefijo(texto: "/static/"): servirFichero()
default:                         cuatroCeroCuatro()
}
