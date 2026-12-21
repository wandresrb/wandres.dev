/* fabricar un contenedor es fabricar namespaces: una bandera por dimension */
int flags = CLONE_NEWPID    /* arbol de procesos propio */
	  | CLONE_NEWNET    /* pila de red propia */
	  | CLONE_NEWNS     /* arbol de montajes propio */
	  | CLONE_NEWUTS    /* hostname propio */
	  | CLONE_NEWIPC    /* colas y semaforos IPC propios */
	  | CLONE_NEWUSER   /* mapa de UID propio: root dentro, no fuera */
	  | SIGCHLD;
pid_t hijo = clone(fn_contenedor, pila_top, flags, NULL);
