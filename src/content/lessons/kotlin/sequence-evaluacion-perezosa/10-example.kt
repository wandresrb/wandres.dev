val reiterable = listOf(1, 2, 3).asSequence()
reiterable.toList()      // funciona
reiterable.toList()      // vuelve a funcionar: pide un iterador nuevo

val unaVez = origen.iterator().asSequence().constrainOnce()
unaVez.toList()          // funciona
unaVez.toList()          // lanza: la secuencia ya se consumio
