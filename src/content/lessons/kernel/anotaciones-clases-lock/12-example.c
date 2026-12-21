void update_rq_clock(struct rq *rq)
{
	lockdep_assert_held(&rq->lock);   /* WARN si el lock no esta tomado */
	/* ... actualizar el reloj de la runqueue ... */
}
