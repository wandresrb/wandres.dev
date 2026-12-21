func observar(_ n: borrowing Nodo) { }   // prestado: cero retain, cero release
func absorber(_ n: consuming Nodo) { }   // poseido: el llamado libera al terminar
