import Dispatch

func programar(_ n: inout Int, en cola: DispatchQueue) {
    // cola.async { n += 1 }
    // ERROR: escaping closure captures 'inout' parameter 'n'
    n += 1   // solo la mutación síncrona es legal
}
