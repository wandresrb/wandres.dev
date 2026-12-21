// La resiliencia de bibliotecas en una linea de codigo:
// congelar un tipo es prometer que su disposicion no cambiara,
// y esa promesa es exactamente lo que una seccion de impacto declara.
@frozen public struct Punto {
    public var x: Double
    public var y: Double
}
// A partir de aqui anadir un campo rompe binarios ya compilados.
// La propuesta que introduce algo asi debe decirlo en su seccion
// de compatibilidad de ABI, no dejarlo para las notas de version.
