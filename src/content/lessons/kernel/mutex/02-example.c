struct mutex {
	atomic_long_t			owner;		/* task_struct del dueño + flags en bits bajos */
	raw_spinlock_t			wait_lock;	/* protege wait_list */
	struct optimistic_spin_queue	osq;		/* cola MCS de los que giran */
	struct list_head		wait_list;	/* los que duermen esperando */
};
