/* fs/read_write.c (esquema) */
ssize_t vfs_read(struct file *file, char __user *buf, size_t count, loff_t *pos)
{
	if (!(file->f_mode & FMODE_READ))
		return -EBADF;
	if (unlikely(!file->f_op->read && !file->f_op->read_iter))
		return -EINVAL;

	if (file->f_op->read)
		return file->f_op->read(file, buf, count, pos);   /* forma simple */
	else
		return new_sync_read(file, buf, count, pos);      /* usa read_iter */
}
