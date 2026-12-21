/* include/linux/kobject.h (resumido) */
struct kset {
	struct list_head list;        /* todos sus kobjects */
	spinlock_t list_lock;
	struct kobject kobj;          /* un kset ES un kobject */
	const struct kset_uevent_ops *uevent_ops;  /* filtra y completa los uevents */
};

/* crea el kset y lo cuelga bajo /sys/kernel */
struct kset *ks = kset_create_and_add("termos", NULL, kernel_kobj);
