/* fs/ext4/file.c: el .mmap de ext4 es minimalista */
static int ext4_file_mmap(struct file *file, struct vm_area_struct *vma)
{
	/* ...comprobaciones de DAX y journal... */
	vma->vm_ops = &ext4_file_vm_ops;   /* instala .fault, .page_mkwrite... */
	return 0;
}
