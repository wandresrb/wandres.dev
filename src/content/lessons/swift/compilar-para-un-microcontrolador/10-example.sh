llvm-size -A firmware.elf                 # bytes por seccion
llvm-nm --size-sort --print-size firmware.elf | tail -30
llvm-objdump -d --demangle firmware.elf | less
