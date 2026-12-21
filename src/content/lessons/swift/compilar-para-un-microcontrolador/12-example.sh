llvm-objcopy -O binary firmware.elf firmware.bin
probe-rs download --chip RP2040 firmware.elf
