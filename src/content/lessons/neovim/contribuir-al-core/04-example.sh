# Preparar el entorno una sola vez y no volver a pensar en el
git clone https://github.com/neovim/neovim && cd neovim
make CMAKE_BUILD_TYPE=RelWithDebInfo
./build/bin/nvim --clean            # tu construccion, sin tu configuracion
make functionaltest                 # la suite completa, para saber que partes de verde
