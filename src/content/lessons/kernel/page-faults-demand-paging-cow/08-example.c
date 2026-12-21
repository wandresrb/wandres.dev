/* Camino rapido de do_user_addr_fault */
vma = lock_vma_under_rcu(mm, address);       /* toma solo el lock de ESTA vma */
if (vma) {
	fault = handle_mm_fault(vma, address,
	                        flags | FAULT_FLAG_VMA_LOCK, regs);
	vma_end_read(vma);
	if (!(fault & VM_FAULT_RETRY))
		return;                          /* resuelto sin mmap_lock */
}
/* Complicacion (hay que asignar tablas, fusionar...): cae al camino lento */
mmap_read_lock(mm);
/* ...find_vma + handle_mm_fault clasicos... */
