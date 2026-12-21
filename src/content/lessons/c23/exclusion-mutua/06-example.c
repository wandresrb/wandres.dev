mtx_lock(&m);
while (!hay_trabajo(&cola))       /* while, JAMAS if */
    cnd_wait(&no_vacia, &m);      /* suelta m, duerme, y vuelve con m tomado */
Tarea t = sacar(&cola);
mtx_unlock(&m);
