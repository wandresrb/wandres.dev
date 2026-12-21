# en el Kbuild del directorio del modulo:  obj-m += modulo_minimo.o
make -C /lib/modules/$(uname -r)/build M=$PWD   # construye modulo_minimo.ko
sudo insmod modulo_minimo.ko                     # init corre; mira dmesg
lsmod | grep modulo_minimo                       # cargado, como cualquier .ko
sudo rmmod modulo_minimo                         # Drop corre; mira dmesg
