let vista = numeros.lazy.map { $0 * 2 }.filter { $0 > 10 }
// tipo: LazyFilterSequence<LazyMapSequence<[Int], Int>>
// aqui no se ha ejecutado NI UNA sola de las dos closures

for x in vista { print(x) }   // ahora si: un unico recorrido
let arr = Array(vista)        // materializar fuerza el calculo
