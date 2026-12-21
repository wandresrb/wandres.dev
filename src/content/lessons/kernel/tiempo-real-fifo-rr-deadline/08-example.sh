# de cada 1_000_000 us, 950_000 us como maximo para SCHED_FIFO/RR
cat /proc/sys/kernel/sched_rt_period_us     # 1000000
cat /proc/sys/kernel/sched_rt_runtime_us    #  950000  (95%)
