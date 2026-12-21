local win = api.nvim_open_win(buf, true, {
  split = "right",   -- left, right, above, below
  win   = 0,         -- respecto a la ventana actual
  width = 40,
})
