grep -E 'pgscan_kswapd|pgsteal_kswapd|pgscan_direct|pgsteal_direct' /proc/vmstat
# pgscan_kswapd   482113904   <- reclaim de fondo: sano
# pgscan_direct     9042288   <- reclaim directo: hilos bloqueados
