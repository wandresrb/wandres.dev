folio_order(folio);      /* log2 del numero de paginas: 0, 2, 4, 9... */
folio_nr_pages(folio);   /* 1 << order */
folio_size(folio);       /* bytes: PAGE_SIZE << order */
folio_test_large(folio); /* cierto si el orden es mayor que cero */
