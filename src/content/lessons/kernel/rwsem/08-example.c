static struct percpu_rw_semaphore fs_freeze_sem;

/* lector: baratísimo, sin rebote de caché entre CPUs */
percpu_down_read(&fs_freeze_sem);
	...operación normal del sistema de archivos...
percpu_up_read(&fs_freeze_sem);
