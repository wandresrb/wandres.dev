struct super_block {
	/* ... */
	const struct super_operations	*s_op;
};

struct inode {
	/* ... */
	const struct inode_operations	*i_op;    /* verbos de espacio de nombres */
	const struct file_operations	*i_fop;   /* file_ops por defecto al abrir */
	struct address_space		*i_mapping;   /* apunta a a_ops (page cache) */
};

struct file {
	/* ... */
	const struct file_operations	*f_op;    /* copiado de i_fop en open() */
};
