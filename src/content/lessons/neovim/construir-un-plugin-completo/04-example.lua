-- lua/pico/ui.lua
local U = { buf = nil, win = nil }

function U.geometria(o)
  local ancho = math.floor(vim.o.columns * o.ancho)
  local alto = math.floor(vim.o.lines * o.alto)
  return { relative = "editor", width = ancho, height = alto,
    row = math.floor((vim.o.lines - alto) / 2),
    col = math.floor((vim.o.columns - ancho) / 2),
    border = o.borde, title = " pico ", title_pos = "center" }
end

function U.abierto() return U.win ~= nil and vim.api.nvim_win_is_valid(U.win) end

function U.abrir(o, ruta)
  vim.fn.mkdir(vim.fs.dirname(ruta), "p")
  if not (U.buf and vim.api.nvim_buf_is_valid(U.buf)) then
    U.buf = vim.fn.bufadd(ruta)                 -- buffer real ligado al fichero
    vim.fn.bufload(U.buf)
    vim.bo[U.buf].filetype = o.filetype
    vim.bo[U.buf].bufhidden = "hide"            -- sobrevive al cierre de la ventana
    vim.keymap.set("n", o.cerrar_con, U.cerrar, { buffer = U.buf, desc = "cierra pico" })
  end
  U.win = vim.api.nvim_open_win(U.buf, true, U.geometria(o))
  vim.wo[U.win].winfixbuf = true                -- nadie puede colar otro buffer aqui
end

function U.cerrar()
  if U.buf and vim.api.nvim_buf_is_valid(U.buf) and vim.bo[U.buf].modified then
    vim.api.nvim_buf_call(U.buf, function() vim.cmd("silent write") end)
    vim.api.nvim_exec_autocmds("User", { pattern = "PicoGuardado" })
  end
  if U.abierto() then vim.api.nvim_win_close(U.win, true) end
  U.win = nil
end
return U
