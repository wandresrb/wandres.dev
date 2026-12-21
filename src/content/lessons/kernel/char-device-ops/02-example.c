static int mi_open(struct inode *inode, struct file *file)
{
	pr_info("dispositivo abierto por %s\n", current->comm);
	return 0;
}

static int mi_release(struct inode *inode, struct file *file)
{
	pr_info("dispositivo cerrado\n");
	return 0;
}
