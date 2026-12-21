$ ls -Z /etc/shadow
system_u:object_r:shadow_t:s0 /etc/shadow
$ ps -eZ | grep nginx
system_u:system_r:httpd_t:s0 ... nginx
# httpd_t no tiene regla para leer shadow_t: denegado, corra como corra
