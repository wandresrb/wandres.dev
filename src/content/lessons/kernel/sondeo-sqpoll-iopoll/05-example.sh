# Localizar el hilo de sondeo del kernel y medir su consumo bajo carga
ps -eLf | grep iou-sqp          # un hilo iou-sqp-<pid> por grupo de anillos
pidstat -t -p $(pgrep miapp) 1  # el hilo gira mientras haya trabajo pendiente
