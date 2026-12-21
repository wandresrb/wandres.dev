static int myfs_mknod(struct mnt_idmap *idmap, struct inode *dir,
		      struct dentry *dentry, umode_t mode, dev_t dev)
{
	struct inode *inode = myfs_get_inode(dir->i_sb, dir, mode);

	if (!inode)
		return -ENOSPC;

	d_instantiate(dentry, inode);   /* ata el inodo nuevo a su dentry */
	dget(dentry);                   /* el dcache retiene el archivo vivo */
	inode_set_mtime_to_ts(dir, inode_set_ctime_current(dir));
	return 0;
}

static int myfs_create(struct mnt_idmap *idmap, struct inode *dir,
		       struct dentry *dentry, umode_t mode, bool excl)
{
	return myfs_mknod(idmap, dir, dentry, mode | S_IFREG, 0);
}

static struct dentry *myfs_mkdir(struct mnt_idmap *idmap, struct inode *dir,
				 struct dentry *dentry, umode_t mode)
{
	int ret = myfs_mknod(idmap, dir, dentry, mode | S_IFDIR, 0);

	if (ret)
		return ERR_PTR(ret);
	inc_nlink(dir);   /* el '..' del hijo suma un enlace al padre */
	return NULL;      /* en 7.x mkdir devuelve dentry: NULL = usa el que se paso */
}

static const struct inode_operations myfs_dir_iops = {
	.create	= myfs_create,
	.lookup	= simple_lookup,   /* todo lo que existe esta en el dcache */
	.link	= simple_link,
	.unlink	= simple_unlink,
	.mkdir	= myfs_mkdir,
	.rmdir	= simple_rmdir,
	.mknod	= myfs_mknod,
	.rename	= simple_rename,
};
