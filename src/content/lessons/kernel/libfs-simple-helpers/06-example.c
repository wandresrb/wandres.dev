/* fs/libfs.c */
const struct file_operations simple_dir_operations = {
	.open		= dcache_dir_open,
	.release	= dcache_dir_close,
	.llseek		= dcache_dir_lseek,
	.read		= generic_read_dir,
	.iterate_shared	= dcache_readdir,   /* readdir leyendo el dcache */
	.fsync		= noop_fsync,
};
