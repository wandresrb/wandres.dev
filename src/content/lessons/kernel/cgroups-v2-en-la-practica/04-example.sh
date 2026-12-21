echo "+memory" > /sys/fs/cgroup/cgroup.subtree_control

echo 536870912  > /sys/fs/cgroup/clienteA/memory.max   # 512 MiB: techo duro, OOM si se pasa
echo 450M       > /sys/fs/cgroup/clienteA/memory.high  # 450 MiB: freno por reclaim, no mata
echo 128M       > /sys/fs/cgroup/clienteA/memory.low   # 128 MiB: protegidos del reclaim ajeno

cat /sys/fs/cgroup/clienteA/memory.current             # uso actual en bytes
cat /sys/fs/cgroup/clienteA/memory.events              # low high max oom oom_kill: contadores
