local items = vim.fn.getqflist({ lines = salida, efm = [[%f:%l:%c: %m]] }).items
items = vim.tbl_filter(function(it) return it.valid == 1 end, items)
vim.diagnostic.set(ns, bufnr, vim.diagnostic.fromqflist(items))
