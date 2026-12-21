sudo awk '/kmalloc/ {print $1}' /proc/slabinfo | sort -u
# kmalloc-64          <- NORMAL:  el caso comun
# kmalloc-cg-64       <- CGROUP:  con __GFP_ACCOUNT, contabilizado a memcg
# dma-kmalloc-64      <- DMA:     con GFP_DMA, memoria apta para DMA legado
# kmalloc-rnd-07-64   <- RANDOM:  copias barajadas para endurecer el heap
