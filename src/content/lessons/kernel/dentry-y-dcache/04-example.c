/* comprobar si una dentry es negativa */
static inline bool d_is_negative(const struct dentry *dentry)
{
	return d_inode(dentry) == NULL;
}
