mtx_t m;
mtx_init(&m, mtx_plain);
mtx_lock(&m);
contador++;              // protegido: un hilo a la vez
mtx_unlock(&m);
