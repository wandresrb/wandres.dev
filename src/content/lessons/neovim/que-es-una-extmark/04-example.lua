-- Un rango que cubre de la fila 3 col 0 a la fila 5 col 10
vim.api.nvim_buf_set_extmark(0, ns, 3, 0, {
  end_row = 5,
  end_col = 10,
  right_gravity = true,        -- el inicio se pega al texto de su derecha
  end_right_gravity = false,   -- el final se pega al texto de su izquierda
  hl_group = "Visual",
})
