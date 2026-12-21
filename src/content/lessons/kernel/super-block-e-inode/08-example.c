/* fs/ext4/ext4.h (esquema) */
struct ext4_inode_info {
	__le32          i_data[15];      /* punteros directos e indirectos */
	__u32           i_flags;
	/* ... mucho estado especifico de ext4 ... */
	struct inode    vfs_inode;       /* el inodo generico, empotrado */
};

/* del inodo generico al especifico, coste cero */
static inline struct ext4_inode_info *EXT4_I(struct inode *inode)
{
	return container_of(inode, struct ext4_inode_info, vfs_inode);
}
