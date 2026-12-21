/* fs/namei.c (esquema del camino rapido) */
static struct dentry *lookup_fast(struct nameidata *nd)
{
	if (nd->flags & LOOKUP_RCU) {
		unsigned seq;
		/* busqueda sin candados, validada por seqlock */
		struct dentry *dentry = __d_lookup_rcu(nd->path.dentry,
						       &nd->last, &seq);
		if (unlikely(!dentry))
			return NULL;                 /* fallo: caeremos al ref-walk */
		/* revalida con d_seq; si cambio, abortamos el rcu-walk */
		return dentry;
	}
	return __d_lookup(nd->path.dentry, &nd->last);  /* camino con refcount */
}
