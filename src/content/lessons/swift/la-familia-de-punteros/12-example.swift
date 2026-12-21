// El patron clasico: llevar un objeto Swift a traves de una API de C
let objeto = MiClase()
let contexto = Unmanaged.passRetained(objeto).toOpaque()   // retiene, da un puntero crudo

// ... mas tarde, dentro del callback ...
let recuperado = Unmanaged<MiClase>.fromOpaque(contexto).takeRetainedValue()   // libera
