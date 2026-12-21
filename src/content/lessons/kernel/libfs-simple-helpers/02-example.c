/* fs/libfs.c (recortado) */
int simple_unlink(struct inode *dir, struct dentry *dentry)
{
	struct inode *inode = d_inode(dentry);

	inode_set_ctime_current(inode);
	inode_set_mtime_to_ts(dir, inode_set_ctime_current(dir));
	drop_nlink(inode);   /* un enlace menos: al llegar a 0, el inodo muere */
	dput(dentry);        /* suelta la referencia del dentry del padre */
	return 0;
}
