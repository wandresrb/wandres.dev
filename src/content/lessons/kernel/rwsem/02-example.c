struct rw_semaphore {
	atomic_long_t			count;		/* nº de lectores + flags de estado */
	atomic_long_t			owner;		/* task del escritor, o marca de lector */
	struct optimistic_spin_queue	osq;		/* spinning para el escritor */
	raw_spinlock_t			wait_lock;
	struct list_head		wait_list;
};
