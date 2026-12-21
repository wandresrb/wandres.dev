/* clone3, openat2, statx, sched_setattr: todas comparten esta idea.
 * userspace pasa un puntero a la struct y su tamano; el kernel se adapta. */
struct sched_attr {
	__u32 size;           /* el tamano que conoce quien llama */
	__u32 sched_policy;
	__u64 sched_flags;
	/* ... campos que fueron creciendo version a version ... */
};

long sched_setattr(pid_t pid, struct sched_attr *attr, unsigned int flags);
