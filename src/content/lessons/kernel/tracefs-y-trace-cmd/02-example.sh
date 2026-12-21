sudo mount -t tracefs nodev /sys/kernel/tracing
ls /sys/kernel/tracing
# available_tracers  current_tracer  trace  trace_pipe  tracing_on
# set_ftrace_filter  events/  instances/  per_cpu/  options/  trace_clock ...
