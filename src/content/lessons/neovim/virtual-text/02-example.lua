local ns = vim.api.nvim_create_namespace("demo.virt")

vim.api.nvim_buf_set_extmark(0, ns, 4, 0, {
  virt_text = {
    { "  ", "Comment" },
    { "18 ms", "DiagnosticHint" },
  },
  virt_text_pos = "eol",
})
