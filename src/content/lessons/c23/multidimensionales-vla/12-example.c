/* El compilador ya sabe cuantas columnas hay: puede escalar los indices */
void escalar(size_t filas, size_t cols, double m[filas][cols], double k) {
    for (size_t i = 0; i < filas; i++)
        for (size_t j = 0; j < cols; j++)
            m[i][j] *= k;
}
