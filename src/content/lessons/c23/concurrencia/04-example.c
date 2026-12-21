int contador = 0;
// dos hilos haciendo contador++ un millón de veces cada uno
// contador++ NO es atómico: es leer, sumar, escribir.
// los hilos se pisan → el total final es menor que 2 millones (¡y varía!)
