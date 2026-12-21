// SPDX-License-Identifier: GPL-2.0
#include <linux/module.h>
#include <linux/fs.h>
#include <linux/pagemap.h>
#include <linux/mount.h>

#define MYFS_MAGIC 0x6d796673   /* 'myfs' en ASCII */

static const struct address_space_operations myfs_aops = {
	.read_folio	= simple_read_folio,
	.write_begin	= simple_write_begin,
	.write_end	= simple_write_end,
	.dirty_folio	= noop_dirty_folio,
};

static const struct file_operations myfs_file_ops = {
	.read_iter	= generic_file_read_iter,   /* lee desde el page cache */
	.write_iter	= generic_file_write_iter,  /* escribe al page cache */
	.mmap		= generic_file_mmap,
	.fsync		= noop_fsync,               /* en RAM no hay nada que sincronizar */
	.splice_read	= filemap_splice_read,
	.splice_write	= iter_file_splice_write,
	.llseek		= generic_file_llseek,
};

static const struct inode_operations myfs_file_iops = {
	.setattr	= simple_setattr,
	.getattr	= simple_getattr,
};

static const struct inode_operations myfs_dir_iops;   /* definida mas abajo */

static struct inode *myfs_get_inode(struct super_block *sb,
				    const struct inode *dir, umode_t mode)
{
	struct inode *inode = new_inode(sb);

	if (!inode)
		return NULL;

	inode->i_ino = get_next_ino();                      /* numero de inodo unico */
	inode_init_owner(&nop_mnt_idmap, inode, dir, mode); /* uid, gid y modo */
	inode->i_mapping->a_ops = &myfs_aops;               /* page cache del inodo */
	mapping_set_gfp_mask(inode->i_mapping, GFP_HIGHUSER);
	simple_inode_init_ts(inode);                        /* atime = mtime = ctime = ahora */

	switch (mode & S_IFMT) {
	case S_IFREG:                                       /* archivo regular */
		inode->i_op  = &myfs_file_iops;
		inode->i_fop = &myfs_file_ops;
		break;
	case S_IFDIR:                                       /* directorio */
		inode->i_op  = &myfs_dir_iops;
		inode->i_fop = &simple_dir_operations;      /* readdir vía dcache */
		inc_nlink(inode);                           /* la entrada '.' apunta a si mismo */
		break;
	default:                                            /* dispositivos, fifos, sockets */
		init_special_inode(inode, mode, 0);
		break;
	}
	return inode;
}
