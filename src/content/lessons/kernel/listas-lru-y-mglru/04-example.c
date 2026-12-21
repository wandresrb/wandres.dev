/* mm/vmscan.c — el corazón de la segunda oportunidad */
static enum folio_references folio_check_references(struct folio *folio,
						    struct scan_control *sc)
{
	unsigned long vm_flags;
	int referenced_ptes, referenced_folio;

	/* ¿algún PTE joven (bit accessed) apunta al folio? */
	referenced_ptes = folio_referenced(folio, 1,
					   sc->target_mem_cgroup, &vm_flags);
	referenced_folio = folio_test_clear_referenced(folio);

	if (referenced_ptes) {
		/* muy referenciada o ejecutable: promover a la activa */
		if (referenced_folio || (vm_flags & VM_EXEC))
			return FOLIOREF_ACTIVATE;

		folio_set_referenced(folio);   /* primera tregua: conservar */
		return FOLIOREF_KEEP;
	}
	return FOLIOREF_RECLAIM;            /* sin referencias: expulsable */
}
