gcc -std=c23 -O2 -g -fno-omit-frame-pointer -rdynamic prog.c -o prog
perf record --call-graph fp ./prog && perf report --stdio
addr2line -e prog -f -C 0x401136
