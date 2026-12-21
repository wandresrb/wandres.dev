let s = crearSesion()   // llega como referencia, no como valor copiado
s.enviar("hola")        // el importador inserta retener y liberar
