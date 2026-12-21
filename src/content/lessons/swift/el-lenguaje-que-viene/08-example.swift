// El desplazamiento del valor por defecto, en dos lineas
@MainActor final class Vista { var titulo = "" }   // antes: anotar para ser seguro

nonisolated func calcular() async -> Int { 0 }     // ahora corre donde le llaman
@concurrent func cruzarNumeros() async -> Int { 0 } // pides paralelismo explicito
