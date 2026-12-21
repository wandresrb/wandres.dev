/* mm/filemap.c (esquema) */
ssize_t generic_perform_write(struct kiocb *iocb, struct iov_iter *i)
{
	do {
		/* el fs reserva bloques y devuelve un folio bloqueado */
		a_ops->write_begin(file, mapping, pos, bytes, &folio, &fsdata);

		/* copia del usuario al folio; puede fallar por fallo de pagina */
		copied = copy_folio_from_iter_atomic(folio, offset, bytes, i);
		flush_dcache_folio(folio);

		/* el fs marca el folio sucio y lo desbloquea */
		a_ops->write_end(file, mapping, pos, bytes, copied, folio, fsdata);

		/* frena al escritor si hay demasiado sucio pendiente */
		balance_dirty_pages_ratelimited(mapping);
	} while (iov_iter_count(i));
}
