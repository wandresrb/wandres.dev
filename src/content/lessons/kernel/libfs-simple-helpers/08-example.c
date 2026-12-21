struct tree_descr {
	const char *name;
	const struct file_operations *ops;
	int mode;
};

/* la entrada 0 esta reservada; un name vacio termina el vector */
static const struct tree_descr myfs_files[] = {
	[1] = { "control", &myfs_control_fops, 0644 },
	[2] = { "status",  &myfs_status_fops,  0444 },
	{ "", NULL, 0 }
};

static int myfs_fill_super(struct super_block *sb, struct fs_context *fc)
{
	return simple_fill_super(sb, MYFS_MAGIC, myfs_files);
}
