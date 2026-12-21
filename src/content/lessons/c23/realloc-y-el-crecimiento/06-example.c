static bool vector_reservar(Vector *v, size_t minima) {
    if (minima <= v->capacidad) return true;

    size_t nueva = v->capacidad ? v->capacidad + v->capacidad / 2 : 8;
    if (nueva < minima) nueva = minima;

    int *tmp = realloc(v->datos, nueva * sizeof *v->datos);
    if (!tmp) return false;          // el vector sigue intacto y usable

    v->datos     = tmp;
    v->capacidad = nueva;
    return true;
}
