curl -R -O https://www.lua.org/ftp/lua-5.5.0.tar.gz
tar zxf lua-5.5.0.tar.gz
cd lua-5.5.0
make all test          # detecta la plataforma y ejecuta una comprobacion minima
sudo make install      # o: make local, para dejarlo dentro del arbol de fuentes
