/* fs/namei.c (esquema muy simplificado de walk_component) */
static int walk_component(struct nameidata *nd, int flags)
{
	struct dentry *dentry;

	dentry = lookup_fast(nd);              /* dcache: rcu-walk o ref-walk */
	if (unlikely(!dentry)) {
		/* fallo de dcache: hay que preguntar al sistema de archivos */
		dentry = lookup_slow(&nd->last, nd->path.dentry, flags);
		if (IS_ERR(dentry))
			return PTR_ERR(dentry);
	}
	/* avanza nd->path al componente recien resuelto */
	return step_into(nd, flags, dentry);
}
