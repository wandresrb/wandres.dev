# gVisor: el contenedor corre sobre runsc, no sobre el kernel del anfitrion
docker run --runtime=runsc alpine cat /proc/version
# las syscalls de la app las atiende el Sentry, un kernel en espacio de usuario
