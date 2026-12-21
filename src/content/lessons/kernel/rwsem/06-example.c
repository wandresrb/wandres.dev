/* coge en lectura solo si nadie escribe ahora mismo */
if (!down_read_trylock(&config_sem))
	return -EAGAIN;		/* había o venía un escritor */
...leer sin dormir esperando...
up_read(&config_sem);
