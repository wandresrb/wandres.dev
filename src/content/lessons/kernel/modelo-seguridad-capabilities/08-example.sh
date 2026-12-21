# dar a un binario solo el poder de abrir puertos privilegiados, nada mas
setcap 'cap_net_bind_service=+ep' /usr/bin/miservidor
getcap /usr/bin/miservidor
# /usr/bin/miservidor cap_net_bind_service=ep

# ping moderno ya no es setuid root: lleva una sola capability
getcap /usr/bin/ping
# /usr/bin/ping cap_net_raw=ep
