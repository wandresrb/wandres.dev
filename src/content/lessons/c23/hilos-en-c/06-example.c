thrd_t h;
if (thrd_create(&h, trabajador, &datos) != thrd_success)
    return 1;

int codigo;
thrd_join(h, &codigo);      /* bloquea hasta que termine; recoge el int */
