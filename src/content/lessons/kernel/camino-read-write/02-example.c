/* mm/filemap.c (esquema) */
ssize_t filemap_read(struct kiocb *iocb, struct iov_iter *iter, ssize_t already)
{
	struct folio_batch fbatch;
	do {
		/* localiza (o trae) los folios del rango pedido */
		filemap_get_pages(iocb, iter->count, &fbatch, ...);

		for (i = 0; i < folio_batch_count(&fbatch); i++) {
			struct folio *folio = fbatch.folios[i];
			/* copia del folio al espacio de usuario, sin bloqueo */
			copied = copy_folio_to_iter(folio, offset, bytes, iter);
		}
	} while (iov_iter_count(iter) && !error);
}
