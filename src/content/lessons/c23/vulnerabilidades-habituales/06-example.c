void copiar(uint32_t n, const int *fuente) {
    int *buf = malloc(n * sizeof(int));   // n * 4 puede envolver a un numero pequeno
    for (uint32_t i = 0; i < n; i++)
        buf[i] = fuente[i];               // se escribe segun n, no segun lo reservado
}
