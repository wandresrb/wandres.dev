vim.api.nvim_buf_set_extmark(0, ns, 20, 0, {
  sign_text = "▎",
  sign_hl_group = "GitSignsAdd",
  number_hl_group = "GitSignsAddNr",
  line_hl_group = "DiffAdd",
  priority = 10,
})
