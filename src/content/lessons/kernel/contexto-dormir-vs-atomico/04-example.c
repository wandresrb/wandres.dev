void *kmalloc(size_t size, gfp_t flags)
{
	/* con GFP_KERNEL el asignador puede entrar en reclamo y dormir;
	 * con GFP_ATOMIC no. La anotación lo refleja: */
	might_sleep_if(gfpflags_allow_blocking(flags));
	...
}
