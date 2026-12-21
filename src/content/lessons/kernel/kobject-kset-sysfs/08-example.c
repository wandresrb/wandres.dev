struct termo *t = kzalloc(sizeof(*t), GFP_KERNEL);

/* inicializa con el ktype y lo cuelga bajo /sys/kernel/termo0 */
kobject_init_and_add(&t->kobj, &termo_ktype, kernel_kobj, "termo0");
kobject_uevent(&t->kobj, KOBJ_ADD);   /* avisa a userspace del alta */

/* ...mas tarde, al destruir: no kfree directo, sino soltar la referencia */
kobject_put(&t->kobj);   /* en cero, dispara termo_release y libera la struct */
