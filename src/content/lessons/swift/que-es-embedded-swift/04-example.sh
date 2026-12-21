swiftc -target armv6m-none-none-eabi \
       -enable-experimental-feature Embedded \
       -wmo -Osize \
       -Xcc -mcpu=cortex-m0plus \
       -c Blink.swift -o Blink.o
