-- plugin/pico.lua : el fichero completo, nada mas debe vivir aqui
if vim.g.loaded_pico or vim.fn.has("nvim-0.10") == 0 then return end
vim.g.loaded_pico = true

vim.api.nvim_create_user_command("Pico", function(o)
  require("pico").abrir(o.args)          -- el require ocurre al invocar
end, { nargs = "?", desc = "abre el bloc del proyecto" })

vim.api.nvim_create_autocmd("FileType", {
  pattern = "markdown",
  callback = function(ev) require("pico.markdown").adjuntar(ev.buf) end,
})
