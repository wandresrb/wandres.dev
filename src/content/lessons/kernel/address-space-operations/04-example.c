/* buscar el folio en el offset 'index', o NULL si no esta cacheado */
struct folio *folio = filemap_get_folio(mapping, index);

/* variante todopoderosa: busca y, con FGP_CREAT, crea si falta */
folio = __filemap_get_folio(mapping, index,
                            FGP_LOCK | FGP_CREAT, mapping_gfp_mask(mapping));
