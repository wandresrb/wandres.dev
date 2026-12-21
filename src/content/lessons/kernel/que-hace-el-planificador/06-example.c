struct rq {
	raw_spinlock_t		__lock;    /* protege esta runqueue */
	unsigned int		nr_running; /* cuantas tareas listas hay aqui */

	struct cfs_rq		cfs;       /* subcola de la clase fair (EEVDF) */
	struct rt_rq		rt;        /* subcola de tiempo real */
	struct dl_rq		dl;        /* subcola de deadline */

	struct task_struct __rcu *curr;    /* la tarea que corre ahora */
	struct task_struct	*idle;     /* la tarea idle de este nucleo */
	struct task_struct	*stop;     /* el hilo stop/migracion */
	u64			clock;     /* reloj de la runqueue */
	/* ... */
};

DECLARE_PER_CPU_SHARED_ALIGNED(struct rq, runqueues);
#define cpu_rq(cpu)   (&per_cpu(runqueues, (cpu)))
#define this_rq()     this_cpu_ptr(&runqueues)
#define task_rq(p)    cpu_rq(task_cpu(p))
