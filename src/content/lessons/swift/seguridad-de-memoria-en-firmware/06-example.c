// La longitud viene de la red y nadie la valida
void recibir(const uint8_t *trama) {
    uint8_t destino[64];
    memcpy(destino, trama + 2, trama[1]);   // trama[1] puede valer 255
}
