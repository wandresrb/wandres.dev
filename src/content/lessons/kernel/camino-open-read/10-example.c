/* fs/read_write.c (esquema) */
ssize_t ksys_read(unsigned int fd, char __user *buf, size_t count)
{
	struct fd f = fdget_pos(fd);           /* fd -> struct file */
	loff_t pos = file_pos_read(f.file);    /* lee f_pos */
	ssize_t ret = vfs_read(f.file, buf, count, &pos);

	if (ret >= 0)
		file_pos_write(f.file, pos);   /* avanza f_pos */
	fdput_pos(f);
	return ret;
}
