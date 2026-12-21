-- Las coordenadas que alimentan la edicion del arbol
vim.api.nvim_buf_attach(0, false, {
  on_bytes = function(_, buf, _tick,
                      fila_ini, col_ini, byte_ini,
                      filas_viejas, cols_viejas, bytes_viejos,
                      filas_nuevas, cols_nuevas, bytes_nuevos)
    -- inicio del cambio, tamanio anterior y tamanio nuevo
    -- treesitter traduce esto a una edicion sobre el arbol
  end,
})
