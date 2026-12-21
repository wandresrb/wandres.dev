val h = scope.launch { puedeFallar() }

h.join()                    // no lanza nada aunque la corrutina fallara
println(h.isCancelled)      // asi se averigua si termino mal

// invokeOnCompletion recibe la causa, o null si termino bien
h.invokeOnCompletion { causa ->
    if (causa != null) registro.aviso("termino con causa", causa)
}
