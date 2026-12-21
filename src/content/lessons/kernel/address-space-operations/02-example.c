/* include/linux/fs.h (recortado) */
struct address_space {
	struct inode		*host;      /* el inodo dueño de esta cache */
	struct xarray		i_pages;    /* los folios, indexados por offset */
	struct rw_semaphore	invalidate_lock;
	gfp_t			gfp_mask;   /* como asignar folios para esta cache */
	unsigned long		nrpages;    /* numero de paginas cacheadas */
	pgoff_t			writeback_index;
	const struct address_space_operations *a_ops;
	unsigned long		flags;
	errseq_t		wb_err;     /* errores de writeback para fsync */
	struct rb_root_cached	i_mmap;     /* mapeos VM de este archivo */
};
