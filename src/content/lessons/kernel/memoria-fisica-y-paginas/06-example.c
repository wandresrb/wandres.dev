unsigned long pfn  = page_to_pfn(page);      /* pagina  -> PFN                */
struct page  *p    = pfn_to_page(pfn);        /* PFN     -> pagina             */
phys_addr_t   phys = page_to_phys(page);      /* pagina  -> direccion fisica   */
void         *virt = page_address(page);      /* pagina  -> virtual (mapa directo) */
struct page  *p2   = virt_to_page(virt);      /* virtual -> pagina             */
