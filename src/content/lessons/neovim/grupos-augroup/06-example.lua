-- lua/config/autocmds.lua
local function augroup(nombre)
  return vim.api.nvim_create_augroup("dios_" .. nombre, { clear = true })
end

-- Restaurar la posicion del cursor al reabrir un archivo (2.1, ahora con grupo y desc)
vim.api.nvim_create_autocmd("BufReadPost", {
  group = augroup("ultima_posicion"),
  desc = "Vuelve a la ultima linea editada",
  callback = function(args)
    local marca = vim.api.nvim_buf_get_mark(args.buf, '"')
    if marca[1] > 0 and marca[1] <= vim.api.nvim_buf_line_count(args.buf) then
      pcall(vim.api.nvim_win_set_cursor, 0, marca)
    end
  end,
})

-- Cerrar buffers auxiliares con q, solo donde tiene sentido
vim.api.nvim_create_autocmd("FileType", {
  group = augroup("cierre_rapido"),
  pattern = { "help", "qf", "man", "checkhealth", "lspinfo" },
  desc = "Mapea q para cerrar ventanas auxiliares",
  callback = function(args)
    vim.bo[args.buf].buflisted = false
    vim.keymap.set("n", "q", "<cmd>close<cr>", { buffer = args.buf, silent = true })
  end,
})
