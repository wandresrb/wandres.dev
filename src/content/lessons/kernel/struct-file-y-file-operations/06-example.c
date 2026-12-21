/* fs/char_dev.c */
static const struct file_operations def_chr_fops = {
	.open  = chrdev_open,
	.llseek = noop_llseek,
};

static int chrdev_open(struct inode *inode, struct file *filp)
{
	struct cdev *p = inode->i_cdev;          /* el cdev del nivel 13 */
	const struct file_operations *fops;

	fops = fops_get(p->ops);                 /* TUS operaciones del driver */
	replace_fops(filp, fops);                /* filp->f_op = fops */

	if (filp->f_op->open)
		return filp->f_op->open(inode, filp);  /* llama a tu mi_open */
	return 0;
}
