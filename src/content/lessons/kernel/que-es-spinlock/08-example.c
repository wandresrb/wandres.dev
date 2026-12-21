/* include/linux/spinlock_api_smp.h, simplificado */
static inline void __raw_spin_lock(raw_spinlock_t *lock)
{
	preempt_disable();                              /* 1 */
	spin_acquire(&lock->dep_map, 0, 0, _RET_IP_);   /* 2 */
	LOCK_CONTENDED(lock, do_raw_spin_trylock, do_raw_spin_lock); /* 3 */
}
