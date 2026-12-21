char *big = vzalloc(16 << 20);   /* 16 MB a cero, virtualmente contiguos */
if (!big)
	return -ENOMEM;
/* ... uso ... */
vfree(big);
