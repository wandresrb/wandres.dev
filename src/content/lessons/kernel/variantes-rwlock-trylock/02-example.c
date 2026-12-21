#include <linux/rwlock.h>

static DEFINE_RWLOCK(mi_rwlock);

/* lado lector: varios a la vez, ninguno escribe */
read_lock(&mi_rwlock);
valor = dato_compartido;
read_unlock(&mi_rwlock);

/* lado escritor: exclusivo, sin lectores ni otro escritor */
write_lock(&mi_rwlock);
dato_compartido = nuevo;
write_unlock(&mi_rwlock);
