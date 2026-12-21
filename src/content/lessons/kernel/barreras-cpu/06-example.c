/* CPU 0: productor */
data = 42;
smp_wmb();               /* empareja con smp_rmb de CPU 1  */
WRITE_ONCE(ready, 1);    /* la escritura de data queda antes de esta */

/* CPU 1: consumidor */
while (READ_ONCE(ready) == 0)
	cpu_relax();
smp_rmb();               /* empareja con smp_wmb de CPU 0  */
usar(data);              /* la carga de ready queda antes de esta */
