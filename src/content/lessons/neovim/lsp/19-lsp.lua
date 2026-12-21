vim.diagnostic.config({
  virtual_text = { severity = { min = vim.diagnostic.severity.WARN }, prefix = "●" },
  virtual_lines = { current_line = true },   -- el mensaje completo, solo en la linea del cursor
  underline = true,
  update_in_insert = false,
  severity_sort = true,
  float = { border = "rounded", source = true },
  signs = {
    text = {
      [vim.diagnostic.severity.ERROR] = " ",
      [vim.diagnostic.severity.WARN]  = " ",
      [vim.diagnostic.severity.HINT]  = " ",
      [vim.diagnostic.severity.INFO]  = " ",
    },
  },
})
