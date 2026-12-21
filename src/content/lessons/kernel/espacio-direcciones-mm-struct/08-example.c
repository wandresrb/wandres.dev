struct vm_area_struct *vma;
VMA_ITERATOR(vmi, mm, 0);              /* iterador desde la direccion 0 */

mmap_read_lock(mm);                    /* toma el mmap_lock en lectura */
for_each_vma(vmi, vma)
	pr_info("%lx-%lx flags=%lx\n", vma->vm_start, vma->vm_end, vma->vm_flags);
mmap_read_unlock(mm);

/* Buscar la VMA de una direccion concreta: */
vma = find_vma(mm, address);
if (vma && address >= vma->vm_start)
	; /* la direccion cae dentro de esta VMA */
