enum {
	BD_MUTEX_NORMAL,
	BD_MUTEX_WHOLE,
	BD_MUTEX_PARTITION,
};

/* se sabe que el disco entero ya esta bloqueado en el nivel WHOLE */
mutex_lock_nested(&part->bd_mutex, BD_MUTEX_PARTITION);
