struct vm_area_struct {
	unsigned long vm_start;        /* primera direccion, inclusive */
	unsigned long vm_end;          /* primera fuera, exclusive */
	struct mm_struct *vm_mm;       /* el espacio al que pertenece */
	pgprot_t vm_page_prot;         /* permisos de hardware para las PTE */
	vm_flags_t vm_flags;           /* VM_READ, VM_WRITE, VM_EXEC, VM_SHARED... */
	struct anon_vma *anon_vma;     /* mapeo inverso para paginas anonimas */
	const struct vm_operations_struct *vm_ops; /* callbacks: fault, open... */
	unsigned long vm_pgoff;        /* desplazamiento en vm_file, en paginas */
	struct file *vm_file;          /* fichero mapeado, o NULL si es anonimo */
	void *vm_private_data;
};
