// un atributo de solo lectura que expone un contador
static ssize_t contador_show(struct kobject *kobj,
                             struct kobj_attribute *attr, char *buf) {
    return sysfs_emit(buf, "%d\n", mi_contador);
}
static struct kobj_attribute contador_attr = __ATTR_RO(contador);
// … registrar con sysfs_create_file bajo un kobject …
