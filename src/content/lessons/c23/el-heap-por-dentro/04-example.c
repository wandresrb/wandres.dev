// Reconstruccion conceptual del encabezado estilo glibc.
struct bloque {
    size_t tam_anterior;   // solo significativo si el bloque previo esta libre
    size_t tam;            // tamano total, con banderas en los bits bajos
    // A partir de aqui empieza lo que malloc te devuelve.
    // Si el bloque esta libre, estos mismos bytes guardan los
    // enlaces adelante y atras de la lista de libres.
};
