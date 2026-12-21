-- El residuo de conocimiento por pareja: puro dato declarativo.
vim.lsp.config["luals"] = {
  cmd = { "lua-language-server" },
  filetypes = { "lua" },
  root_markers = { ".luarc.json", ".git" },
  settings = { Lua = { runtime = { version = "LuaJIT" } } },
}

vim.lsp.enable("luals")
