struct semaphore {
	raw_spinlock_t		lock;
	unsigned int		count;		/* permisos disponibles */
	struct list_head	wait_list;	/* los que duermen esperando */
};
