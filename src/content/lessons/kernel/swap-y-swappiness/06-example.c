/* mm/memory.c — falta de página sobre una dirección swapeada */
entry = pte_to_swp_entry(vmf->orig_pte);   /* el PTE guardaba el slot */
folio = swap_cache_get_folio(entry, ...);
if (!folio) {
	/* leer del disco: cuenta como pswpin y como un refault */
	folio = swapin_readahead(entry, GFP_HIGHUSER_MOVABLE, vmf);
}
