sudo grep -E '^kmalloc-[0-9]' /proc/slabinfo | awk '{print $1, $4}'
# kmalloc-8     8
# kmalloc-16    16
# kmalloc-32    32
# kmalloc-64    64
# kmalloc-96    96
# kmalloc-128   128
# kmalloc-192   192
# kmalloc-256   256
# ... hasta kmalloc-8k (8192)
