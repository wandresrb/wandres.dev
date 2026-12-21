# crear un contenedor a mano es crear namespaces: un arbol de procesos propio
unshare --pid --net --mount --fork --mount-proc /bin/sh
# dentro, este proceso se cree el PID 1 de su propio universo
ps aux            # solo se ve a si mismo
lsns              # desde el anfitrion: lista los namespaces existentes
