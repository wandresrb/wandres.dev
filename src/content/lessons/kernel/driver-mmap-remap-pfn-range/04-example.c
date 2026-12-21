static int mydev_mmap(struct file *filp, struct vm_area_struct *vma)
{
	struct mydev *dev = filp->private_data;
	unsigned long size = vma->vm_end - vma->vm_start;
	unsigned long pfn  = dev->phys_base >> PAGE_SHIFT;   /* marco fisico base */

	if (size > dev->len)
		return -EINVAL;

	/* Memoria de dispositivo: no cacheable, sin struct page, no volcar a core */
	vm_flags_set(vma, VM_IO | VM_PFNMAP | VM_DONTEXPAND | VM_DONTDUMP);
	vma->vm_page_prot = pgprot_noncached(vma->vm_page_prot);

	return remap_pfn_range(vma, vma->vm_start,
	                       pfn + vma->vm_pgoff,  /* respeta el offset de mmap */
	                       size, vma->vm_page_prot);
}
