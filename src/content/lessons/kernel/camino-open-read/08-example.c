/* fs/open.c (esquema de do_dentry_open) */
static int do_dentry_open(struct file *f, ...)
{
	struct inode *inode = f->f_path.dentry->d_inode;

	f->f_inode   = inode;
	f->f_mapping = inode->i_mapping;          /* atajo al page cache */
	f->f_op      = fops_get(inode->i_fop);    /* vtable por defecto del inodo */

	if (f->f_op->open) {
		int error = f->f_op->open(inode, f);  /* el open concreto */
		if (error)
			return error;
	}
	return 0;
}
