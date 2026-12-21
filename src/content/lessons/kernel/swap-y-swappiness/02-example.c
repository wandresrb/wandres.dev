/* mm/vmscan.c — dentro de shrink_folio_list, rama anónima */
if (folio_test_anon(folio) && !folio_test_swapcache(folio)) {
	if (!folio_alloc_swap(folio, ...))   /* reservar slot de swap */
		goto activate_locked;        /* sin swap: devolver a la activa */
}

/* sustituir cada PTE que mapea el folio por una entrada de swap */
try_to_unmap(folio, ttu_flags);

/* escribir el folio a su slot de swap */
pageout(folio, mapping, &plug);          /* -> swap_writepage */
