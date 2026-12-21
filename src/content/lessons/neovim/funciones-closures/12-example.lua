local ok, mod = pcall(require, "telescope")
if not ok then
  vim.notify("telescope no disponible: " .. mod, vim.log.levels.WARN)
  return
end
mod.setup({})
