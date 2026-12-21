-- Un interruptor real: activar y desactivar formato al guardar en caliente
local NOMBRE = "dios_formato_al_guardar"

local function activar()
  local g = vim.api.nvim_create_augroup(NOMBRE, { clear = true })
  vim.api.nvim_create_autocmd("BufWritePre", {
    group = g,
    desc = "Formatea antes de escribir",
    callback = function(args)
      vim.lsp.buf.format({ bufnr = args.buf })
    end,
  })
end

local function desactivar()
  pcall(vim.api.nvim_del_augroup_by_name, NOMBRE)
end

vim.api.nvim_create_user_command("FormatoAlGuardar", function(opts)
  if opts.args == "off" then desactivar() else activar() end
end, { nargs = 1, complete = function() return { "on", "off" } end })
