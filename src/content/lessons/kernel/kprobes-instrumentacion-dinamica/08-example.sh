# funciones prohibidas para kprobes
sudo cat /sys/kernel/debug/kprobes/blacklist | head
# 0xffffffff81a01000-0xffffffff81a01260  do_int3
# 0xffffffff81a02100-0xffffffff81a02390  kprobe_int3_handler
