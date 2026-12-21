/* Decrementa; si llega a 0, coge 'lock' y devuelve true, todo atomico */
if (refcount_dec_and_lock(&r->ref, &lista_lock)) {
	list_del(&r->nodo);            /* protegido por el lock */
	spin_unlock(&lista_lock);
	kfree(r);
}
