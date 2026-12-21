String[] cadenas = new String[] { "a", "b" };
Object[] objetos = cadenas;          // permitido: los arreglos son covariantes
objetos[0] = Integer.valueOf(42);    // compila, y lanza ArrayStoreException
