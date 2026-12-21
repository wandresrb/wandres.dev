static void *dividir(BloqueLibre *b, size_t pedido) {
    size_t total = TAM(b->cabecera);
    size_t resto = total - pedido;

    if (resto >= MIN_BLOQUE) {                     // el resto vive por si mismo
        poner_cabecera(b, pedido, EN_USO);
        BloqueLibre *r = (BloqueLibre *)((unsigned char *)b + pedido);
        poner_cabecera(r, resto, ANTERIOR_USO);
        poner_pie(r, resto);
        insertar_en_bin(r);
    } else {
        poner_cabecera(b, total, EN_USO);          // sobrante regalado al usuario
        marcar_anterior_en_uso(siguiente_fisico(b));
    }
    return (unsigned char *)b + sizeof(size_t);
}
