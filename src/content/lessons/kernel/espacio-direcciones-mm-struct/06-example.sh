cat /proc/self/maps
# 5623a1c00000-5623a1c01000 r-xp 00000000 08:02 1310795 /usr/bin/cat  <- una VMA
# 7f3b2a4c0000-7f3b2a4e2000 r--p 00000000 08:02 2097550 .../libc.so.6 <- otra VMA
# 7ffde3a00000-7ffde3a21000 rw-p 00000000 00:00 0       [stack]        <- otra VMA
