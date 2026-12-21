# todas las propiedades que udev ve de un nodo, y re-sintetizar altas
udevadm info --query=all --name=/dev/sda
udevadm trigger --action=add --subsystem-match=block
