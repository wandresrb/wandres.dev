vm.dirty_bytes = 0             # alternativa absoluta a dirty_ratio (0 = usar el %)
vm.dirty_expire_centisecs = 3000   # un folio sucio mas de 30 s debe bajarse
vm.dirty_writeback_centisecs = 500 # el flusher despierta cada 5 s a revisar
