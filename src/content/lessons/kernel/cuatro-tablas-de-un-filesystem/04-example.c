struct super_operations {
	struct inode *(*alloc_inode)(struct super_block *sb);
	void (*free_inode)(struct inode *);          /* liberacion diferida por RCU */
	void (*destroy_inode)(struct inode *);
	int  (*write_inode)(struct inode *, struct writeback_control *);
	void (*evict_inode)(struct inode *);         /* soltar bloques en disco */
	void (*put_super)(struct super_block *);
	int  (*sync_fs)(struct super_block *, int wait);
	int  (*statfs)(struct dentry *, struct kstatfs *);   /* responde a df */
	int  (*drop_inode)(struct inode *);
	int  (*show_options)(struct seq_file *, struct dentry *);
};
