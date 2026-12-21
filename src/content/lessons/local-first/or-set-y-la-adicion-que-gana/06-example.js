const s = crear("A");
anadir(s, "urgente");        // etiqueta A:1
retirar(s, "urgente");       // mata A:1
contiene(s, "urgente");      // false

anadir(s, "urgente");        // etiqueta A:2, nunca observada por nadie
contiene(s, "urgente");      // true: el usuario recupera su etiqueta
