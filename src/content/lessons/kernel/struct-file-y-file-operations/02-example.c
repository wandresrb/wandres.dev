/* include/linux/fs.h (muy recortado) */
struct file {
	file_ref_t                 f_ref;        /* refcount moderno, antes f_count */
	fmode_t                    f_mode;       /* FMODE_READ, FMODE_WRITE... */
	const struct file_operations *f_op;      /* la vtable del archivo abierto */
	struct address_space      *f_mapping;    /* el page cache del inodo */
	void                      *private_data; /* estado privado del driver */
	struct inode              *f_inode;      /* el inodo abierto */
	unsigned int               f_flags;      /* O_NONBLOCK, O_APPEND... */
	const struct cred         *f_cred;       /* credenciales del que abrio */
	struct path                f_path;       /* dentry mas vfsmount */
	loff_t                     f_pos;        /* EL offset actual de lectura */
	struct file_ra_state       f_ra;         /* estado de readahead */
};
