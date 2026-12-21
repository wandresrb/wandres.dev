/* solo para código de muy bajo nivel; casi nunca en un driver */
static DEFINE_RAW_SPINLOCK(sched_lock);

raw_spin_lock(&sched_lock);
/* aquí no se duerme jamás, ni siquiera bajo PREEMPT_RT */
raw_spin_unlock(&sched_lock);
