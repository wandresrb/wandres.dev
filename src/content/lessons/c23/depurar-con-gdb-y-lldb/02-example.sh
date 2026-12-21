gcc -std=c23 -Og -g3 -fno-omit-frame-pointer crash.c -o crash

gdb ./crash                     # GNU, el estandar en Linux
lldb ./crash                    # LLVM, el estandar en macOS
