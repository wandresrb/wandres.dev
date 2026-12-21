/* include/linux/fs.h (muy recortado) */
struct inode {
	umode_t                 i_mode;      /* tipo y permisos */
	kuid_t                  i_uid;       /* dueno */
	kgid_t                  i_gid;       /* grupo */
	const struct inode_operations *i_op; /* vtable de metadatos */
	struct super_block     *i_sb;        /* a que montaje pertenece */
	struct address_space   *i_mapping;   /* su page cache (nivel 24) */
	unsigned long           i_ino;       /* numero de inodo, unico en el sb */
	const unsigned int      i_nlink;     /* cuantos nombres lo apuntan */
	loff_t                  i_size;      /* tamano en bytes */
	blkcnt_t                i_blocks;    /* bloques ocupados */
	atomic_t                i_count;     /* referencias en memoria */
	const struct file_operations *i_fop; /* fops por defecto al abrir */
	struct address_space    i_data;      /* el address_space empotrado */
	union {
		struct cdev    *i_cdev;      /* si es un char device (nivel 13) */
		char           *i_link;      /* si es un enlace simbolico */
	};
	void                   *i_private;   /* datos privados del fs o driver */
};
