struct termo {
	struct kobject kobj;   /* el kobject incrustado */
	int milicelsius;
};

static inline struct termo *to_termo(struct kobject *kobj)
{
	return container_of(kobj, struct termo, kobj);
}

/* SE LLAMA cuando el ultimo kref se suelta: aqui se libera el contenedor */
static void termo_release(struct kobject *kobj)
{
	kfree(to_termo(kobj));
}

/* enruta las lecturas de cualquier atributo del kobject */
static ssize_t termo_show(struct kobject *kobj, struct attribute *attr, char *buf)
{
	return sysfs_emit(buf, "%d\n", to_termo(kobj)->milicelsius);
}

static const struct sysfs_ops termo_sysfs_ops = {
	.show = termo_show,
};

static struct attribute termo_attr = { .name = "milicelsius", .mode = 0444 };
static struct attribute *termo_attrs[] = { &termo_attr, NULL };
ATTRIBUTE_GROUPS(termo);

static const struct kobj_type termo_ktype = {
	.release	= termo_release,       /* libera al llegar a cero */
	.sysfs_ops	= &termo_sysfs_ops,    /* como se leen los atributos */
	.default_groups	= termo_groups,        /* ficheros a crear en el directorio */
};
