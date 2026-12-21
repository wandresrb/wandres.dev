/* fallo duro: el lector necesita ya estas paginas */
void page_cache_sync_readahead(struct address_space *, struct file_ra_state *,
                               struct file *, pgoff_t index, unsigned long count);

/* el lector rozo una pagina marcada: relanza la ventana sin bloquear */
void page_cache_async_readahead(struct address_space *, struct file_ra_state *,
                                struct file *, struct folio *, unsigned long count);
