val (_, unidad) = medida            // component1 no llega a llamarse

lista.map { (v, u) -> "$v $u" }     // un parametro desestructurado
lista.map { v, u -> "" }            // error: la lambda no tiene dos parametros
