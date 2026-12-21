-- mover y agrandar una flotante ya existente
api.nvim_win_set_config(win, { relative = "editor", row = 2, col = 4,
                               width = 80, height = 20 })

-- convertir una flotante en division a la derecha
api.nvim_win_set_config(win, { split = "right", win = 0 })
