# ver el estado de cada sonda: [OPTIMIZED] indica el salto directo
sudo cat /sys/kernel/debug/kprobes/list
# ffffffff81234560  k  kernel_clone+0x0    [FTRACE]
# ffffffff81456780  k  vfs_read+0x0        [OPTIMIZED]
