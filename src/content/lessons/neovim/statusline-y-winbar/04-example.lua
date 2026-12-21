local M = {}

local ICONO_MODO = {
  n = "NORMAL", i = "INSERTAR", v = "VISUAL", V = "VISUAL LIN",
  R = "REEMPLAZAR", c = "COMANDO", t = "TERMINAL",
}

function M.render()
  local modo = ICONO_MODO[vim.api.nvim_get_mode().mode:sub(1, 1)] or "OTRO"
  local partes = {
    "%#StatusLineModo# ", modo, " %#StatusLine# ",
    "%<%f %m%r",
    "%=",
    M.diagnosticos(),                       -- ya cacheado, ver mas abajo
    " %y  %l:%c  %P ",
  }
  return table.concat(partes)
end

_G.MiBarra = M                               -- accesible desde la plantilla
vim.o.statusline = "%{%v:lua.MiBarra.render()%}"
