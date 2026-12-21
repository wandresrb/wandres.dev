# Cortex-M0 y M0+ : Raspberry Pi Pico, muchos STM32 de la serie F0
swiftc -target armv6m-none-none-eabi \
       -enable-experimental-feature Embedded \
       -wmo -Osize \
       -Xcc -mcpu=cortex-m0plus -Xcc -mfloat-abi=soft \
       -Xfrontend -function-sections \
       -c Firmware.swift -o Firmware.o
