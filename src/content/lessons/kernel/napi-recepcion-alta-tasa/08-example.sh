# sintomas de saturacion: cuota de softirq agotada
cat /proc/net/softnet_stat        # col 1: procesados, col 3: time_squeeze
sysctl net.core.netdev_budget     # net.core.netdev_budget = 300
