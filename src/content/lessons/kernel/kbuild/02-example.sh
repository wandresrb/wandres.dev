make -j$(nproc)      # compila la imagen usando todos los núcleos
make modules         # compila los módulos (si no lo hizo ya 'make')
sudo make modules_install   # instala los .ko en /lib/modules/
sudo make install    # instala la imagen y actualiza el bootloader
