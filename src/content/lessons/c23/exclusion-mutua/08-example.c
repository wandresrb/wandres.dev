#define CAP 64

typedef struct {
    mtx_t m;
    cnd_t no_lleno, no_vacio;
    Tarea buf[CAP];
    size_t cabeza, cola, n;
} Canal;

void canal_enviar(Canal *c, Tarea t) {
    mtx_lock(&c->m);
    while (c->n == CAP)
        cnd_wait(&c->no_lleno, &c->m);
    c->buf[c->cola] = t;
    c->cola = (c->cola + 1) % CAP;
    c->n++;
    mtx_unlock(&c->m);
    cnd_signal(&c->no_vacio);          /* hay algo que consumir */
}

Tarea canal_recibir(Canal *c) {
    mtx_lock(&c->m);
    while (c->n == 0)
        cnd_wait(&c->no_vacio, &c->m);
    Tarea t = c->buf[c->cabeza];
    c->cabeza = (c->cabeza + 1) % CAP;
    c->n--;
    mtx_unlock(&c->m);
    cnd_signal(&c->no_lleno);          /* hay hueco para producir */
    return t;
}
