/* O de n al cuadrado: strlen se llama en cada iteración */
for (size_t i = 0; i < strlen(s); i++)
    procesar(s[i]);

/* O de n: la longitud se calcula una vez */
size_t len = strlen(s);
for (size_t i = 0; i < len; i++)
    procesar(s[i]);
