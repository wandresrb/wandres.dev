-- Cuenta disparos por evento durante una sesion de trabajo
local cuentas = {}
vim.api.nvim_create_autocmd(
  { "CursorMoved", "CursorMovedI", "TextChanged", "BufEnter", "InsertLeave" },
  {
    group = vim.api.nvim_create_augroup("dios_metricas", { clear = true }),
    callback = function(args)
      cuentas[args.event] = (cuentas[args.event] or 0) + 1
    end,
  }
)
vim.api.nvim_create_user_command("Disparos", function() vim.print(cuentas) end, {})
