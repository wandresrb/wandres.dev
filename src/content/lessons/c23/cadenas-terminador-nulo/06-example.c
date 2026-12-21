/* Cuadratico: strlen se reevalua en cada iteracion */
for (size_t i = 0; i < strlen(s); i++)
    procesar(s[i]);

/* Lineal: la longitud se calcula una sola vez */
size_t n = strlen(s);
for (size_t i = 0; i < n; i++)
    procesar(s[i]);
