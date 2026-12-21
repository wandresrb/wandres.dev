# dentro del shell aislado, con /srv/rootfs conteniendo una mini distro
mount --bind /srv/rootfs /srv/rootfs      # pivot_root exige que sea un mount
cd /srv/rootfs
mkdir -p vieja_raiz
pivot_root . vieja_raiz                    # . pasa a ser /, la antigua a vieja_raiz
umount -l /vieja_raiz                       # cortar el cordon con el host
mount -t proc proc /proc                    # un /proc que refleje el pid namespace
hostname contenedor
exec ps aux                                 # solo TUS procesos; PID 1 es tu shell
