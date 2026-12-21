# confirmar el resultado tras arrancar con esos parametros
cat /sys/devices/system/cpu/isolated      #  2-5
cat /sys/devices/system/cpu/nohz_full      #  2-5
cat /proc/cmdline                          #  ...isolcpus=... nohz_full=...
