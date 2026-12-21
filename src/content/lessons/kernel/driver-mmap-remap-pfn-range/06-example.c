static vm_fault_t mydev_fault(struct vm_fault *vmf)
{
	struct mydev *dev = vmf->vma->vm_private_data;
	unsigned long offset = vmf->pgoff << PAGE_SHIFT;   /* byte dentro del buffer */
	struct page *page;

	if (offset >= dev->len)
		return VM_FAULT_SIGBUS;            /* fuera de rango: senal al proceso */

	page = vmalloc_to_page(dev->buf + offset); /* marco real de esta pagina */
	get_page(page);                            /* referencia que sostiene el mapeo */
	vmf->page = page;                          /* el kernel instala la PTE */
	return 0;
}

static const struct vm_operations_struct mydev_vm_ops = {
	.fault = mydev_fault,
};

static int mydev_mmap(struct file *filp, struct vm_area_struct *vma)
{
	vma->vm_ops = &mydev_vm_ops;
	vma->vm_private_data = filp->private_data;
	vm_flags_set(vma, VM_DONTEXPAND | VM_DONTDUMP);
	return 0;                              /* no se mapea nada aun: sera perezoso */
}
