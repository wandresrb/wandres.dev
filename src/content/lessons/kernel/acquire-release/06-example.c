spin_lock(&lock);     /* ACQUIRE: la sección no empieza antes de aquí */
seccion_critica();
spin_unlock(&lock);   /* RELEASE: la sección termina antes de aquí */
