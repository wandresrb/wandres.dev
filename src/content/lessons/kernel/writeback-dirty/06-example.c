/* llamado desde el camino de escritura tras cada folio (nivel 24.3) */
void balance_dirty_pages_ratelimited(struct address_space *mapping);
/* si se supera dirty_ratio, duerme al escritor hasta drenar lo suficiente */
