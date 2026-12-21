struct task_struct {
	/* En los kernels actuales el estado vive aqui; se lee con READ_ONCE */
	unsigned int			__state;
	void				*stack;       /* pila de kernel de la tarea */

	int				on_cpu;       /* corriendo en una CPU ahora mismo? */
	int				on_rq;        /* encolada en alguna runqueue? */

	int				prio;         /* prioridad efectiva (dinamica) */
	int				static_prio;  /* derivada de nice */
	int				normal_prio;
	unsigned int			rt_priority;  /* prioridad de tiempo real 1..99 */

	const struct sched_class	*sched_class; /* que clase la planifica */
	struct sched_entity		se;           /* estado para fair/EEVDF */
	struct sched_rt_entity		rt;           /* estado para FIFO/RR */
	struct sched_dl_entity		dl;           /* estado para DEADLINE */
	unsigned int			policy;       /* SCHED_NORMAL, SCHED_FIFO... */

	int				nr_cpus_allowed;
	const cpumask_t			*cpus_ptr;
	cpumask_t			cpus_mask;    /* afinidad: donde puede correr */

	struct mm_struct		*mm;          /* espacio de direcciones */
	struct mm_struct		*active_mm;
	pid_t				pid;
	pid_t				tgid;         /* id del grupo de hilos */
	/* ...cientos de campos mas: credenciales, ficheros, senales... */
};
