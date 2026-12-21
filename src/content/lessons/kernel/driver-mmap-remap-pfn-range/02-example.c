static int mydev_mmap(struct file *filp, struct vm_area_struct *vma);

static const struct file_operations mydev_fops = {
	.owner = THIS_MODULE,
	.open  = mydev_open,
	.mmap  = mydev_mmap,       /* <- lo llama el kernel en mmap(2) */
};
