/* include/linux/dcache.h (recortado) */
struct dentry_operations {
	int  (*d_revalidate)(struct dentry *, unsigned int);  /* clave en NFS */
	int  (*d_hash)(const struct dentry *, struct qstr *);
	int  (*d_compare)(const struct dentry *, unsigned int,
			  const char *, const struct qstr *);
	int  (*d_delete)(const struct dentry *);
	void (*d_release)(struct dentry *);
};
