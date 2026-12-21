void consumir(struct cola *q)
{
	lockdep_assert_held(&q->lock);   /* contrato verificado en runtime */
	q->cabeza = q->cabeza->siguiente;
}
