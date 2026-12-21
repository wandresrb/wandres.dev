-- Las capacidades base de Neovim, ampliadas por lo que aporte tu motor
-- de completado o cualquier otro plugin que sepa hablar el protocolo.
local caps = vim.lsp.protocol.make_client_capabilities()

caps.textDocument.completion.completionItem.snippetSupport = true
caps.textDocument.completion.completionItem.resolveSupport = {
  properties = { "documentation", "detail", "additionalTextEdits" },
}
caps.workspace.didChangeWatchedFiles.dynamicRegistration = true

vim.lsp.config("*", { capabilities = caps })
