/* include/linux/fs.h (recortado) */
struct file_system_type {
	const char *name;                       /* "ext4", "btrfs", "nfs"... */
	int fs_flags;
	int (*init_fs_context)(struct fs_context *);  /* API de montaje moderna */
	const struct fs_parameter_spec *parameters;
	void (*kill_sb)(struct super_block *);   /* desmontar y liberar */
	struct module *owner;
	struct file_system_type *next;
	struct hlist_head fs_supers;             /* montajes vivos de este tipo */
};
