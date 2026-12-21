struct objeto *crear_objeto(int tam)
{
	if (tam <= 0)
		return ERR_PTR(-EINVAL);   /* devuelve un "puntero de error" */
	struct objeto *o = kmalloc(tam, GFP_KERNEL);
	if (!o)
		return ERR_PTR(-ENOMEM);
	return o;
}

/* al usarla: */
struct objeto *o = crear_objeto(64);
if (IS_ERR(o))
	return PTR_ERR(o);   /* extrae el -errno del puntero */
