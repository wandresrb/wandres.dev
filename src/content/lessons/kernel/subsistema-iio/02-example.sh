$ ls /sys/bus/iio/devices/iio:device0/
name              in_accel_x_raw    in_accel_y_raw    in_accel_z_raw
in_accel_scale    sampling_frequency               buffer0   trigger0

$ cat /sys/bus/iio/devices/iio:device0/in_accel_x_raw
-16543
$ cat /sys/bus/iio/devices/iio:device0/in_accel_scale
0.000598
