/* de struct page a datos utilizables, sin asumir direccion permanente */
void *src = kmap_local_page(sg_page(sg));
memcpy(dst, src + sg->offset, sg->length);
kunmap_local(src);
