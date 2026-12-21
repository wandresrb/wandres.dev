struct file_operations {
	loff_t  (*llseek)(struct file *, loff_t, int);
	ssize_t (*read_iter)(struct kiocb *, struct iov_iter *);    /* lectura moderna */
	ssize_t (*write_iter)(struct kiocb *, struct iov_iter *);
	int     (*iterate_shared)(struct file *, struct dir_context *);  /* readdir */
	int     (*mmap)(struct file *, struct vm_area_struct *);
	int     (*open)(struct inode *, struct file *);
	int     (*release)(struct inode *, struct file *);
	int     (*fsync)(struct file *, loff_t, loff_t, int datasync);
	ssize_t (*splice_read)(struct file *, loff_t *, struct pipe_inode_info *,
			       size_t, unsigned int);
};
