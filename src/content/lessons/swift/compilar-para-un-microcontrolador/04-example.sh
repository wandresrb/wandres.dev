swiftc -target riscv32-none-none-eabi \
       -enable-experimental-feature Embedded \
       -wmo -Osize \
       -Xcc -march=rv32imac -Xcc -mabi=ilp32 \
       -c Firmware.swift -o Firmware.o
