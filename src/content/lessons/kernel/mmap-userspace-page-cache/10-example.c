struct address_space {
	struct inode        *host;      /* el inodo dueno */
	struct xarray       i_pages;    /* folios cacheados, indexados por pgoff */
	const struct address_space_operations *a_ops; /* readpage, writepage... */
	unsigned long       nrpages;    /* folios residentes ahora mismo */
	/* ... */
};
