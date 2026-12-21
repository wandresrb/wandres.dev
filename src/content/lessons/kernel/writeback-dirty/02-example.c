/* mm/page-writeback.c: transiciones del folio */
filemap_dirty_folio(mapping, folio);   /* 1. sucio: PG_dirty, tag DIRTY */
folio_start_writeback(folio);          /* 2. en vuelo: PG_writeback, tag WRITEBACK */
folio_end_writeback(folio);            /* 3. limpio: quita ambos, el dato ya esta en disco */
