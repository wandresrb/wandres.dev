# 1 = activo. El kernel muestrea, detecta accesos remotos y migra
sysctl kernel.numa_balancing
cat /proc/sys/kernel/numa_balancing_scan_period_min_ms
