# los tracepoints disponibles, ya compilados en el kernel
sudo cat /sys/kernel/tracing/available_events | grep sched:
# sched:sched_switch
# sched:sched_wakeup
# perf puede engancharse a cualquiera de ellos
perf record -e sched:sched_switch -a sleep 3
