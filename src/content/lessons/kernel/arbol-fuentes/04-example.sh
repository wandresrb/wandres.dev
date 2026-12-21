# generar índices de navegación
make cscope        # base de datos para cscope
make tags          # tags para vim/emacs

# buscar dónde se define o usa algo
grep -rn "start_kernel" init/
