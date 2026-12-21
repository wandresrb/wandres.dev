/* mm/oom_kill.c — segar el mm de la víctima en paralelo a su muerte */
static bool __oom_reap_task_mm(struct mm_struct *mm)
{
	struct vm_area_struct *vma;
	VMA_ITERATOR(vmi, mm, 0);

	for_each_vma(vmi, vma) {
		if (vma->vm_flags & (VM_HUGETLB | VM_PFNMAP))
			continue;
		/* desmapear solo anónimas privadas: liberables al instante */
		if (vma_is_anonymous(vma) || !(vma->vm_flags & VM_SHARED))
			unmap_page_range(&tlb, vma, range.start,
					 range.end, NULL);
	}
	return true;
}
