static int myfs_fill_super(struct super_block *sb, void *data, int silent)
{
	struct inode *root;

	sb->s_magic     = MYFS_MAGIC;
	sb->s_op        = &myfs_super_ops;
	sb->s_blocksize = PAGE_SIZE;
	sb->s_blocksize_bits = PAGE_SHIFT;
	sb->s_maxbytes  = MAX_LFS_FILESIZE;
	sb->s_time_gran = 1;

	root = myfs_make_inode(sb, NULL, S_IFDIR | 0755);  /* nivel 38.4 */
	if (!root)
		return -ENOMEM;

	sb->s_root = d_make_root(root);   /* consume el inodo; lo libera si falla */
	if (!sb->s_root)
		return -ENOMEM;              /* no hay iput: d_make_root ya lo hizo */

	return 0;
}
