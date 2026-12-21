sudo mount -t tracefs nodev /sys/kernel/tracing
cd /sys/kernel/tracing
cat available_tracers
# timerlat osnoise hwlat blk function_graph wakeup_dl wakeup_rt wakeup function nop
