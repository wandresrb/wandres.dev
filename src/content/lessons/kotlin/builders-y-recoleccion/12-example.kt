val f = flow { println("ejecuto"); emit(1) }

val a = f.toList()      // ejecuto
val b = f.first()       // ejecuto
launch { f.collect { } } // ejecuto
launch { f.collect { } } // ejecuto
