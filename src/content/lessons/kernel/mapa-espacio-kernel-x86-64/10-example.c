if (virt_addr_valid(p))        /* direct map, respaldado por RAM: __pa vale */
	phys = __pa(p);
else if (is_vmalloc_addr(p))   /* cae en VMALLOC_START .. VMALLOC_END */
	page = vmalloc_to_page(p);
