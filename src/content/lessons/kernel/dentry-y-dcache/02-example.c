/* include/linux/dcache.h (recortado) */
struct dentry {
	unsigned int             d_flags;      /* DCACHE_* protegido por d_lock */
	seqcount_spinlock_t      d_seq;        /* seqlock para el rcu-walk */
	struct hlist_bl_node     d_hash;       /* enlace en la tabla hash global */
	struct dentry           *d_parent;     /* el directorio que la contiene */
	struct qstr              d_name;        /* el nombre: cadena mas su hash */
	struct inode            *d_inode;       /* el inodo, o NULL si es negativa */
	unsigned char            d_iname[40];   /* nombres cortos, sin malloc aparte */
	const struct dentry_operations *d_op;   /* vtable, a menudo NULL */
	struct super_block      *d_sb;          /* montaje al que pertenece */
	struct lockref           d_lockref;     /* candado y refcount en un u64 */
	struct hlist_head        d_children;    /* sus hijas */
	struct hlist_node        d_sib;         /* hermana en la lista del padre */
};
