static int __init kmsan_demo_init(void)
{
	int v;                  /* nace envenenado: sombra a unos */
	int w = v + 1;          /* w hereda el veneno por propagacion */

	if (w > 0)              /* USO observable de un valor sucio */
		pr_info("rama sucia\n");
	return 0;
}
