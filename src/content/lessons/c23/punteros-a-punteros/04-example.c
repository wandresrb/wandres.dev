// MAL: la asignacion se pierde al volver
void reservar_mal(int *destino, size_t n) {
    destino = malloc(n * sizeof *destino);   // solo toca la copia local
}

// BIEN: recibimos la direccion del puntero
bool reservar(int **destino, size_t n) {
    int *tmp = malloc(n * sizeof *tmp);
    if (!tmp) return false;                  // no tocamos *destino si falla
    *destino = tmp;                          // ahora si: modificamos el original
    return true;
}

int *v = nullptr;
if (reservar(&v, 100)) { v[0] = 7; }
free(v);
