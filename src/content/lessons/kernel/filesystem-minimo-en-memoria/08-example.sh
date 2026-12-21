sudo insmod myfs.ko
sudo mkdir -p /mnt/myfs
sudo mount -t myfs none /mnt/myfs

cd /mnt/myfs
sudo mkdir hola
echo "hola kernel" | sudo tee hola/saludo.txt   # write_iter -> page cache
cat hola/saludo.txt                              # read_iter  <- page cache
ls -la hola                                      # iterate_shared <- dcache

sudo umount /mnt/myfs      # kill_litter_super libera dentries e inodos
sudo rmmod myfs
