# cada dispositivo, por su BDF, con su identidad y su driver
ls /sys/bus/pci/devices/
cat /sys/bus/pci/devices/0000:03:00.0/vendor      # p. ej. 0x8086
cat /sys/bus/pci/devices/0000:03:00.0/class       # base, subclase, prog-if
readlink /sys/bus/pci/devices/0000:03:00.0/driver # quien lo maneja
