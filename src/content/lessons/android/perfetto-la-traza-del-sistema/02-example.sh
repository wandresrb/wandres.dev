# Traza de 20 segundos con las categorias que importan para fluidez.
adb shell perfetto -o /data/misc/perfetto-traces/traza.pftrace \
  -t 20s -b 64mb \
  sched freq idle am wm gfx view binder_driver dalvik res memory

adb pull /data/misc/perfetto-traces/traza.pftrace .
