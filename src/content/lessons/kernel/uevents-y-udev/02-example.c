/* el core, al publicar o retirar el dispositivo */
kobject_uevent(&dev->kobj, KOBJ_ADD);      /* alta */
kobject_uevent(&dev->kobj, KOBJ_REMOVE);   /* baja */
