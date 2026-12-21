/* include/linux/preempt.h (esquema del preempt_count por CPU)
 *
 *   NMI     HARDIRQ    SOFTIRQ    PREEMPT
 *   1 bit   4 bits     8 bits     8 bits
 *
 * Cualquier campo distinto de cero => estamos en contexto atómico.
 */
static inline bool in_task(void)
{
	return !(preempt_count() & (NMI_MASK | HARDIRQ_MASK | SOFTIRQ_OFFSET));
}

static inline bool in_interrupt(void)
{
	return preempt_count() & (NMI_MASK | HARDIRQ_MASK | SOFTIRQ_MASK);
}
