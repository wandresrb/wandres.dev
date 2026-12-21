sudo insmod ./hola.ko           # carga este archivo
sudo modprobe hola              # carga 'hola' + sus dependencias (si está instalado)
sudo rmmod hola                 # descarga
sudo modprobe -r hola           # descarga con dependencias
