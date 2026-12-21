/* fuerza writeback del rango y espera; datasync omite metadatos no esenciales */
int vfs_fsync_range(struct file *file, loff_t start, loff_t end, int datasync);
