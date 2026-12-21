# Elegir el modelo sin recompilar (PREEMPT_DYNAMIC)
cat /sys/kernel/debug/sched/preempt        # none (voluntary) full
echo full > /sys/kernel/debug/sched/preempt
# o al arrancar:  preempt=none | voluntary | full
