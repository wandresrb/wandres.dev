# El interruptor del kernel (desde 6.6): kernel.io_uring_disabled
#   0 = habilitado para todos
#   1 = solo procesos con CAP_SYS_ADMIN o en el grupo io_uring_group
#   2 = deshabilitado por completo (varias flotas lo fijan en 2)
sysctl -w kernel.io_uring_disabled=2
