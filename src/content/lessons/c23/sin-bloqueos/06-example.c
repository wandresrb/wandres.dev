typedef struct Nodo Nodo;
struct Nodo { _Atomic(Nodo *) siguiente; int valor; };

static _Atomic(Nodo *) cabeza = nullptr;

void apilar(Nodo *n) {
    Nodo *vieja = atomic_load_explicit(&cabeza, memory_order_relaxed);
    do {
        atomic_store_explicit(&n->siguiente, vieja, memory_order_relaxed);
    } while (!atomic_compare_exchange_weak_explicit(
                 &cabeza, &vieja, n,
                 memory_order_release, memory_order_relaxed));
}

Nodo *desapilar(void) {
    Nodo *arriba = atomic_load_explicit(&cabeza, memory_order_acquire);
    while (arriba &&
           !atomic_compare_exchange_weak_explicit(
               &cabeza, &arriba,
               atomic_load_explicit(&arriba->siguiente, memory_order_relaxed),
               memory_order_acquire, memory_order_acquire))
        ;
    return arriba;
}
