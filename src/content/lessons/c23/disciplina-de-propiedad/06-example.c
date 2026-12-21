void buffer_destruir(Buffer *b) {
    if (!b) return;                  // tolerante al nulo, como free
    if (b->registro) fclose(b->registro);
    free(b->datos);                  // libera lo que posee, en orden inverso
    free(b);                         // y por ultimo la estructura
}
