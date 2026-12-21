void transferir(struct cuenta *x, struct cuenta *y)
{
	struct cuenta *primero = x, *segundo = y;

	if (primero > segundo)                /* orden estable y total */
		swap(primero, segundo);

	spin_lock(&primero->lock);
	spin_lock(&segundo->lock);
	/* ... */
	spin_unlock(&segundo->lock);
	spin_unlock(&primero->lock);
}
