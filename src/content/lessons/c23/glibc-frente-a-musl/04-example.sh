hyperfine './prog-glibc' './prog-musl'          # tiempo total, incluido arranque
/usr/bin/time -v ./prog-musl | grep Maximum     # huella residente maxima
