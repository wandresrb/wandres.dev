bool vector_insertar(Vector *v, int valor) {
    if (v->longitud == v->capacidad &&
        !vector_reservar(v, v->longitud + 1))
        return false;                    // el vector queda intacto

    v->datos[v->longitud++] = valor;
    return true;
}

void vector_destruir(Vector *v) {
    free(v->datos);
    *v = (Vector){ 0 };                  // el invariante se sigue cumpliendo
}
