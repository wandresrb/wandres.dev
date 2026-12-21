#include <linux/module.h>
#include <linux/fs.h>

#define MYFS_MAGIC 0x6d796673   /* 'myfs' en ASCII */

static int myfs_fill_super(struct super_block *sb, void *data, int silent);

static struct dentry *myfs_mount(struct file_system_type *fs_type,
				 int flags, const char *dev_name, void *data)
{
	/* sin dispositivo de respaldo: superbloque anonimo, en RAM */
	return mount_nodev(fs_type, flags, data, myfs_fill_super);
}

static struct file_system_type myfs_type = {
	.owner    = THIS_MODULE,
	.name     = "myfs",           /* el nombre para mount -t myfs */
	.mount    = myfs_mount,       /* la fabrica de superbloques */
	.kill_sb  = kill_litter_super,/* como destruir uno al desmontar */
	.fs_flags = FS_USERNS_MOUNT,  /* montable dentro de un user namespace */
};
MODULE_ALIAS_FS("myfs");

static int __init myfs_init(void)
{
	return register_filesystem(&myfs_type);
}
static void __exit myfs_exit(void)
{
	unregister_filesystem(&myfs_type);
}
module_init(myfs_init);
module_exit(myfs_exit);
MODULE_LICENSE("GPL");
