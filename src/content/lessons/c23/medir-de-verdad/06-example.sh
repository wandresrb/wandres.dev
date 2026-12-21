taskset -c 2 chrt -f 50 setarch --addr-no-randomize \
  perf stat -r 20 -e cycles,instructions,branch-misses,cache-misses ./bench
