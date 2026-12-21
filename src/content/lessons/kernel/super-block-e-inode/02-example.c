/* include/linux/fs.h (recortado) */
struct super_block {
	dev_t                    s_dev;          /* dispositivo, indice de busqueda */
	unsigned long            s_blocksize;    /* tamano de bloque en bytes */
	loff_t                   s_maxbytes;     /* tamano maximo de archivo */
	struct file_system_type *s_type;         /* que formato es */
	const struct super_operations *s_op;     /* la vtable global */
	unsigned long            s_magic;        /* numero magico del formato */
	struct dentry           *s_root;         /* dentry de la raiz del montaje */
	struct block_device     *s_bdev;         /* dispositivo de bloques, si lo hay */
	struct list_head         s_inodes;       /* todos los inodos de este sb */
	void                    *s_fs_info;      /* datos privados del fs */
};
