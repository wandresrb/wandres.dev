val f = flow {
    println("empiezo")
    emit(1)
    emit(2)
}
// Hasta aqui no se ha impreso nada y no existe ningun valor

f.collect { println(it) }   // empiezo, 1, 2
f.collect { println(it) }   // empiezo, 1, 2  otra vez, desde cero
