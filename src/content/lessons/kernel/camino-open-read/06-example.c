/* esquema de una implementacion de lookup en un fs concreto */
static struct dentry *ext4_lookup(struct inode *dir, struct dentry *dentry,
				  unsigned int flags)
{
	struct inode *inode = NULL;
	ino_t ino = ext4_find_entry(dir, &dentry->d_name);  /* busca en el disco */

	if (ino)
		inode = ext4_iget(dir->i_sb, ino);          /* trae el inodo */
	return d_splice_alias(inode, dentry);               /* nombre e inodo unidos */
}
