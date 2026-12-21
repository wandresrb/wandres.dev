int operacion(Lista *l) {
    int rc = 0;
    mtx_lock(&l->candado);
    if (!paso_uno(l))  { rc = -1; goto fin; }
    if (!paso_dos(l))  { rc = -2; goto fin; }
fin:
    mtx_unlock(&l->candado);
    return rc;
}
