static vm_fault_t handle_pte_fault(struct vm_fault *vmf)
{
	if (!vmf->pte) {                       /* PTE nunca materializada */
		if (vma_is_anonymous(vmf->vma))
			return do_anonymous_page(vmf); /* anonimo: pagina a ceros */
		else
			return do_fault(vmf);          /* fichero: -> vm_ops->fault */
	}
	/* ...la PTE existe: quiza es swap, o una escritura sobre pagina protegida... */
	if (vmf->flags & FAULT_FLAG_WRITE && !pte_write(vmf->orig_pte))
		return do_wp_page(vmf);            /* copy-on-write */
	return 0;
}
