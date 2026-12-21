$ sysctl vm.dirty_background_ratio vm.dirty_ratio
vm.dirty_background_ratio = 10   # a partir de aqui, los flusher empiezan en segundo plano
vm.dirty_ratio = 20              # a partir de aqui, se frena al proceso que escribe
