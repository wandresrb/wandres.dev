# La categoria de aplicacion es la que recoge TUS secciones y contadores.
adb shell perfetto -o /data/misc/perfetto-traces/traza.pftrace \
  -t 15s -b 64mb \
  sched freq gfx view app dalvik binder_driver
