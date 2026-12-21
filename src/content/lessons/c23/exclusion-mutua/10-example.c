void transferir(Cuenta *a, Cuenta *b, long importe) {
    Cuenta *primero = a, *segundo = b;
    if ((uintptr_t)b < (uintptr_t)a) { primero = b; segundo = a; }

    mtx_lock(&primero->m);             /* siempre en el mismo orden */
    mtx_lock(&segundo->m);
    a->saldo -= importe;
    b->saldo += importe;
    mtx_unlock(&segundo->m);
    mtx_unlock(&primero->m);
}
