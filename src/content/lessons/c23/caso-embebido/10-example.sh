arm-none-eabi-gcc -std=c23 -mcpu=cortex-m4 -mthumb -ffreestanding -nostdlib \
    -O2 -ffunction-sections -fdata-sections -Wl,--gc-sections \
    -T enlace.ld arranque.c main.c -o firmware.elf -lgcc
arm-none-eabi-size firmware.elf          # text, data y bss por separado
arm-none-eabi-objcopy -O binary firmware.elf firmware.bin
