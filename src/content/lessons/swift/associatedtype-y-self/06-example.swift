// Antes de Swift 5.7 esto era directamente un error de compilacion.
// Hoy es legal, pero con limites reales:
let cajas: [any Contenedor] = [Pila(), Pila()]

for caja in cajas {
    print(caja.cuenta)          // ok: no menciona Elemento
    // caja.anadir(1)           // error: Elemento no se conoce aqui
}
