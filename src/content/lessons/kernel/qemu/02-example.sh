qemu-system-x86_64 \
    -kernel arch/x86/boot/bzImage \      # tu kernel compilado
    -initrd initramfs.cpio.gz \          # un mini espacio de usuario
    -append "console=ttyS0" \            # línea de comandos del kernel
    -nographic                            # todo por la terminal
