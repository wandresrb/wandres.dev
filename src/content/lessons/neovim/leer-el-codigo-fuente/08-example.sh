make CMAKE_BUILD_TYPE=Debug      # genera build/compile_commands.json
ln -s build/compile_commands.json .
nvim src/nvim/api/buffer.c       # con clangd activo: gd, grr, K funcionan
