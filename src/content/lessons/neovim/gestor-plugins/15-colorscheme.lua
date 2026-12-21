return {
"catppuccin/nvim",
name = "catppuccin",
priority = 1000,   -- antes que el resto
lazy = false,      -- nunca diferido
opts = { flavour = "mocha" },
config = function(_, opts)
    require("catppuccin").setup(opts)
    vim.cmd.colorscheme("catppuccin")
end,
}
