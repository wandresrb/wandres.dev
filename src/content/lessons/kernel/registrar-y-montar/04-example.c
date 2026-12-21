/* sin respaldo: cada montaje crea un superbloque nuevo (ramfs, tmpfs, sysfs) */
struct dentry *mount_nodev(struct file_system_type *fs_type, int flags,
			   void *data,
			   int (*fill_super)(struct super_block *, void *, int));

/* respaldo en un dispositivo de bloques (ext4, xfs, btrfs) */
struct dentry *mount_bdev(struct file_system_type *fs_type, int flags,
			  const char *dev_name, void *data,
			  int (*fill_super)(struct super_block *, void *, int));

/* un unico superbloque compartido por todos los montajes de ese tipo */
struct dentry *mount_single(struct file_system_type *fs_type, int flags,
			    void *data,
			    int (*fill_super)(struct super_block *, void *, int));
