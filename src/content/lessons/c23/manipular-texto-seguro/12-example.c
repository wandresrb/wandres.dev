/* Copia acotada: termina siempre y avisa si trunco */
bool copia_str(char *dst, size_t cap, const char *src) {
    if (cap == 0) return false;
    size_t n = strlen(src);
    size_t k = (n < cap - 1) ? n : cap - 1;
    memcpy(dst, src, k);
    dst[k] = '\0';
    return n < cap;                 /* false si hubo truncado */
}

/* Escritor con cursor: componer sin recorrer lo ya escrito */
struct escritor { char *buf; size_t cap, pos; bool desbordado; };

void esc_add(struct escritor *e, const char *txt) {
    if (e->desbordado || e->pos >= e->cap) { e->desbordado = true; return; }
    int r = snprintf(e->buf + e->pos, e->cap - e->pos, "%s", txt);
    if (r < 0 || (size_t)r >= e->cap - e->pos) { e->desbordado = true; return; }
    e->pos += (size_t)r;
}
