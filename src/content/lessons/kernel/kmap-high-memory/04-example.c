void *p = kmap_local_folio(folio, offset);   /* mapea dentro del folio */
/* ... */
kunmap_local(p);
