// en el modulo Nucleo
package struct EstadoInterno {
    package var contador: Int
    package init() { contador = 0 }
}

// en el modulo Tejido, mismo paquete: visible
// en cualquier modulo de otro paquete: no existe
