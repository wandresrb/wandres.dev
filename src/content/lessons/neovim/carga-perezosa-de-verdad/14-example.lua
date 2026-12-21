-- En init.lua, antes del gestor
for _, p in ipairs({
  "netrwPlugin", "tarPlugin", "zipPlugin", "gzip", "tutor",
  "matchit", "matchparen", "rplugin", "spellfile_plugin",
}) do
  vim.g["loaded_" .. p] = 1
end
