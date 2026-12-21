-- Devuelve la tabla; no llames a vim.lsp.config desde aquí.
return {
  cmd = { "lua-language-server" },
  filetypes = { "lua" },
  -- La lista nested indica "igual prioridad": cualquiera de los dos vale.
  root_markers = { { ".luarc.json", ".luarc.jsonc" }, ".git" },
  settings = {
    Lua = {
      runtime = { version = "LuaJIT" },
      workspace = { checkThirdParty = false },
      telemetry = { enable = false },
    },
  },
}
