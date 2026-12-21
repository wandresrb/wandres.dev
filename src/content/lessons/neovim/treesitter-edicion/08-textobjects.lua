return {
"nvim-treesitter/nvim-treesitter-textobjects",
branch = "main",
lazy = false,
init = function()
    vim.g.no_plugin_maps = true
end,
config = function()
    require("nvim-treesitter-textobjects").setup({
      select = { lookahead = true },
      move = { set_jumps = true },
    })
    require("config.textobjects")  -- las teclas, aparte
end,
}
