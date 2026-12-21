/* 1) Operaciones de un solo paso: atomicas frente a IRQ y preferencia */
this_cpu_inc(stats.paquetes);            /* += 1 sobre la copia local */
this_cpu_add(stats.bytes, len);
unsigned long n = this_cpu_read(stats.paquetes);

/* 2) Acceso por puntero de varios pasos: hay que FIJAR el nucleo */
struct net_stats *s = get_cpu_ptr(&stats);  /* desactiva preferencia */
s->paquetes++;
s->bytes += len;
put_cpu_ptr(&stats);                         /* la reactiva */
