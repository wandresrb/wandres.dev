# activar los ejes X e Y y el timestamp
echo 1 > /sys/bus/iio/devices/iio:device0/buffer0/in_accel_x_en
echo 1 > /sys/bus/iio/devices/iio:device0/buffer0/in_accel_y_en
echo 1 > /sys/bus/iio/devices/iio:device0/buffer0/in_timestamp_en

echo 512 > /sys/bus/iio/devices/iio:device0/buffer0/length
# enganchar un trigger hrtimer creado aparte
echo "mi-hrtimer" > /sys/bus/iio/devices/iio:device0/trigger/current_trigger
echo 1 > /sys/bus/iio/devices/iio:device0/buffer0/enable

# leer el flujo binario: cada escaneo son X, Y (16 bits c/u) + timestamp de 64 bits
cat /dev/iio:device0 | hexdump -C
