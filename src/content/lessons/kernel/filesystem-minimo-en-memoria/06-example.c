static const struct super_operations myfs_super_ops = {
	.statfs		= simple_statfs,
	.drop_inode	= generic_delete_inode,   /* inodo sin enlaces = borrar ya */
};

static int myfs_fill_super(struct super_block *sb, void *data, int silent)
{
	struct inode *root;

	sb->s_maxbytes		= MAX_LFS_FILESIZE;
	sb->s_blocksize		= PAGE_SIZE;
	sb->s_blocksize_bits	= PAGE_SHIFT;
	sb->s_magic		= MYFS_MAGIC;
	sb->s_op		= &myfs_super_ops;
	sb->s_time_gran		= 1;

	root = myfs_get_inode(sb, NULL, S_IFDIR | 0755);
	sb->s_root = d_make_root(root);   /* envuelve la raiz; hace iput si falla */
	if (!sb->s_root)
		return -ENOMEM;
	return 0;
}

static struct dentry *myfs_mount(struct file_system_type *fs_type,
				 int flags, const char *dev_name, void *data)
{
	return mount_nodev(fs_type, flags, data, myfs_fill_super);
}

static struct file_system_type myfs_type = {
	.owner		= THIS_MODULE,
	.name		= "myfs",
	.mount		= myfs_mount,
	.kill_sb	= kill_litter_super,   /* libera tambien el arbol de dentries */
	.fs_flags	= FS_USERNS_MOUNT,
};
MODULE_ALIAS_FS("myfs");

static int __init myfs_init(void) { return register_filesystem(&myfs_type); }
static void __exit myfs_exit(void) { unregister_filesystem(&myfs_type); }
module_init(myfs_init);
module_exit(myfs_exit);
MODULE_DESCRIPTION("Sistema de archivos minimo en memoria");
MODULE_LICENSE("GPL");
