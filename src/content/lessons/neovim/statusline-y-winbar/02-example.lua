-- Ejemplo directo, sin Lua de por medio
vim.o.statusline = table.concat({
  "%#StatusLineModo# %{mode()} ",   -- tramo con grupo propio
  "%#StatusLine# %<%f %m%r",        -- ruta truncable, marcas
  "%=",                             -- separador
  "%y  %l:%c  %p%% ",               -- tipo, posicion, porcentaje
})
