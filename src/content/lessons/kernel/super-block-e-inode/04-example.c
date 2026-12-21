/* include/linux/fs.h (recortado) */
struct super_operations {
	struct inode *(*alloc_inode)(struct super_block *sb);  /* reservar en memoria */
	void (*free_inode)(struct inode *);                    /* liberar via RCU */
	int  (*write_inode)(struct inode *, struct writeback_control *);
	void (*evict_inode)(struct inode *);                   /* expulsar del cache */
	int  (*statfs)(struct dentry *, struct kstatfs *);     /* datos para df */
	int  (*sync_fs)(struct super_block *sb, int wait);
	int  (*show_options)(struct seq_file *, struct dentry *);
};
