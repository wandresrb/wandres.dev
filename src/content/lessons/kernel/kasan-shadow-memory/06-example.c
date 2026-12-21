static int __init kasan_demo_init(void)
{
	char *p = kmalloc(64, GFP_KERNEL);

	if (!p)
		return -ENOMEM;
	p[64] = 'x';       /* out-of-bounds: un byte pasado el final */
	kfree(p);
	return p[0];       /* use-after-free */
}
