/* include/linux/gfp.h */
struct folio *folio_alloc(gfp_t gfp, unsigned int order);
void folio_put(struct folio *folio);   /* baja el refcount; libera al llegar a 0 */
