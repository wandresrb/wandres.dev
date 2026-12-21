struct conexion *c;

c = kmalloc(sizeof(*c), GFP_KERNEL);
/* ...se usa la conexion... */
kfree(c);                 /* la memoria vuelve al asignador */

/* miles de lineas despues, en otra ruta del codigo: */
c->estado = ACTIVA;       /* use-after-free: el compilador de C calla */
