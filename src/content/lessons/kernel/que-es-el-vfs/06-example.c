/* fs/ext4/super.c */
static struct file_system_type ext4_fs_type = {
	.owner           = THIS_MODULE,
	.name            = "ext4",
	.init_fs_context = ext4_init_fs_context,
	.parameters      = ext4_param_specs,
	.kill_sb         = ext4_kill_sb,
	.fs_flags        = FS_REQUIRES_DEV | FS_ALLOW_IDMAP | FS_MGTIME,
};

/* en la inicializacion del modulo */
register_filesystem(&ext4_fs_type);
