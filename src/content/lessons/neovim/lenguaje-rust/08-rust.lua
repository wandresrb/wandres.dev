local buf = vim.api.nvim_get_current_buf()
local function map(k, fn, desc)
  vim.keymap.set("n", k, fn, { buffer = buf, desc = desc })
end

map("<leader>rr", function() vim.cmd.RustLsp("runnables") end,            "Rust: runnables")
map("<leader>rt", function() vim.cmd.RustLsp("testables") end,            "Rust: testables")
map("<leader>rd", function() vim.cmd.RustLsp("debuggables") end,          "Rust: debuggables")
map("<leader>rm", function() vim.cmd.RustLsp("expandMacro") end,          "Rust: expandir macro")
map("<leader>re", function() vim.cmd.RustLsp("explainError") end,         "Rust: explicar error")
map("<leader>rD", function() vim.cmd.RustLsp("renderDiagnostic") end,     "Rust: diagnóstico completo")
map("<leader>rc", function() vim.cmd.RustLsp("openCargo") end,            "Rust: abrir Cargo.toml")
map("<leader>ro", function() vim.cmd.RustLsp("openDocs") end,             "Rust: docs.rs del símbolo")
map("K",          function() vim.cmd.RustLsp({ "hover", "actions" }) end, "Rust: hover con acciones")
