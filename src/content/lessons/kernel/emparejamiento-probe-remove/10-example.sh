# desenlazar un dispositivo de su driver, y volver a enlazarlo a mano
echo 0000:03:00.0 > /sys/bus/pci/devices/0000:03:00.0/driver/unbind
echo 0000:03:00.0 > /sys/bus/pci/drivers/nvme/bind
