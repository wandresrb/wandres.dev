const char *malo(void) {
    char local[] = "temporal";
    return local;          /* puntero colgante: el array muere aqui */
}

const char *bueno(void) {
    return "temporal";     /* literal estatico: sobrevive al retorno */
}
