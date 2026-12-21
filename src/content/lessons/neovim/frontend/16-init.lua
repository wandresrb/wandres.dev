local caps = vim.lsp.protocol.make_client_capabilities()
caps.textDocument.completion.completionItem.snippetSupport = true

vim.lsp.config("*", { capabilities = caps })
