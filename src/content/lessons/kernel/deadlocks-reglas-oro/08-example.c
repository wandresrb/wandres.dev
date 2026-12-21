/* ordena por dirección: mismo orden en todos los núcleos */
static void lock_dos(spinlock_t *x, spinlock_t *y)
{
	if (x < y) {
		spin_lock(x);
		spin_lock(y);
	} else {
		spin_lock(y);
		spin_lock(x);
	}
}
