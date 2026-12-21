// La llamada opaca impide eliminar el par retain y release por iteracion
for n in nodos { procesar(n) }        // procesar es any Procesador

// Con tipo concreto e insercion en linea, el par desaparece
for n in nodos { procesadorConcreto.procesar(n) }
