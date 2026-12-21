/* include/linux/kobject.h (resumido) */
struct kobject {
	const char		*name;     /* nombre = directorio en sysfs */
	struct list_head	entry;     /* enlace en el kset */
	struct kobject		*parent;   /* directorio padre en la jerarquia */
	struct kset		*kset;     /* coleccion a la que pertenece */
	const struct kobj_type	*ktype;    /* release + sysfs_ops */
	struct kernfs_node	*sd;       /* su nodo en el arbol de sysfs */
	struct kref		kref;      /* CONTEO DE REFERENCIAS */
	unsigned int state_initialized:1;
	unsigned int state_in_sysfs:1;
	/* ...banderas de estado... */
};
