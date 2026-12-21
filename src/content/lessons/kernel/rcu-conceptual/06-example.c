/* La forma canonica del lado escritor */
p = cfg;                          /* recuerda el viejo */
rcu_assign_pointer(cfg, nuevo);   /* publica: nuevos lectores ven 'nuevo' */
synchronize_rcu();                /* espera un grace period completo */
kfree(p);                         /* los lectores de 'p' ya salieron: seguro */
