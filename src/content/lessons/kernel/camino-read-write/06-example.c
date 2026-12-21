/* include/linux/fs.h */
struct file_ra_state {
	pgoff_t      start;       /* inicio de la ventana actual */
	unsigned int size;        /* tamaño de la ventana, en paginas */
	unsigned int async_size;  /* cola asincrona: cuando quede esto, relanzar */
	unsigned int ra_pages;    /* ventana maxima permitida */
	unsigned int mmap_miss;   /* fallos de mmap, para detectar acceso aleatorio */
	loff_t       prev_pos;    /* posicion de la lectura anterior */
};
