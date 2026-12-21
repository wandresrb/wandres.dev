vim.diagnostic.config({
  severity_sort = true,        -- lo mas grave manda en cada linea
  underline = { severity = { min = vim.diagnostic.severity.WARN } },
  signs = {
    text = {
      [vim.diagnostic.severity.ERROR] = "E",
      [vim.diagnostic.severity.WARN]  = "W",
      [vim.diagnostic.severity.INFO]  = "I",
      [vim.diagnostic.severity.HINT]  = "H",
    },
  },
  virtual_text = { severity = { min = vim.diagnostic.severity.WARN }, prefix = "" },
  virtual_lines = { current_line = true },
  float = { border = "rounded", source = true, header = "" },
  update_in_insert = false,    -- no reescribir mientras se teclea
})
