// 1. El llamante elige el tipo: se especializa, coste cero.
func sumar<C: Contenedor>(_ c: C) -> Int where C.Elemento == Int {
    (0..<c.cuenta).reduce(0) { $0 + c[$1] }
}

// 2. El implementador elige y lo oculta: un solo tipo, identidad conservada.
func pilaVacia() -> some Contenedor { Pila() }

// 3. Tipos distintos en el mismo sitio: caja en ejecucion, miembros limitados.
func contarTodo(_ cajas: [any Contenedor]) -> Int {
    cajas.reduce(0) { $0 + $1.cuenta }
}
