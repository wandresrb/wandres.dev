vim.api.nvim_create_autocmd("BufReadPre", {
  callback = function(args)
    local ok, st = pcall(vim.uv.fs_stat, vim.api.nvim_buf_get_name(args.buf))
    if not ok or not st or st.size < 2 * 1024 * 1024 then return end

    vim.b[args.buf].fichero_enorme = true
    vim.opt_local.swapfile = false
    vim.opt_local.undofile = false
    vim.opt_local.foldmethod = "manual"
    vim.opt_local.synmaxcol = 200
    vim.opt_local.wrap = false
    vim.cmd("syntax clear")
    vim.schedule(function() pcall(vim.treesitter.stop, args.buf) end)
  end,
})
