# reservar memoria para el kernel de captura (en la linea de arranque)
crashkernel=512M

# precargar el kernel de captura sobre la region reservada
kexec -p /boot/vmlinuz-7.3.0 \
      --initrd=/boot/initramfs-kdump.img \
      --append="irqpoll nr_cpus=1 reset_devices"
