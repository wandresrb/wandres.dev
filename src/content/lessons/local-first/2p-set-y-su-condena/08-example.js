const s = crear();

anadir(s, "urgente");
contiene(s, "urgente");    // true
retirar(s, "urgente");
contiene(s, "urgente");    // false

anadir(s, "urgente");      // el usuario vuelve a crear la etiqueta
contiene(s, "urgente");    // false: la baja es absorbente
s.altas.has("urgente");    // true: el alta esta ahi, pero no se vera jamas
