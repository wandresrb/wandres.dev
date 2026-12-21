if (x > 0) {
    puts("positivo");
} else if (x < 0) {
    puts("negativo");
} else {
    puts("cero");
}

// ternario: una expresión, no una sentencia
int abs = (x < 0) ? -x : x;
