static vm_fault_t do_wp_page(struct vm_fault *vmf)
{
	struct folio *folio = ...;             /* la pagina compartida */

	/* Si somos el unico dueno, reutilizamos en el sitio: cero copias */
	if (folio && folio_ref_count(folio) == 1) {
		wp_page_reuse(vmf);                /* solo re-habilita escritura */
		return VM_FAULT_WRITE;
	}
	/* Si hay otros duenos, copiamos a una pagina privada nueva */
	return wp_page_copy(vmf);              /* asigna, copia, instala escribible */
}
