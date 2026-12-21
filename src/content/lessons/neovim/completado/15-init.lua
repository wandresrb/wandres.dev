vim.pack.add({
{ src = "https://github.com/rafamadriz/friendly-snippets" },
{
    src = "https://github.com/saghen/blink.cmp",
    version = vim.version.range("1.x"),  -- última etiqueta de la serie 1
},
})

require("blink.cmp").setup({
keymap = { preset = "default" },
appearance = { nerd_font_variant = "mono" },
sources = { default = { "lsp", "path", "snippets", "buffer" } },
completion = {
    documentation = { auto_show = true, auto_show_delay_ms = 200 },
    ghost_text = { enabled = true },
    menu = { border = "rounded" },
},
signature = { enabled = true, window = { border = "rounded" } },
fuzzy = { implementation = "prefer_rust_with_warning" },
})
