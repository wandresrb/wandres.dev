return {
"saghen/blink.cmp",
version = "1.*",  -- las etiquetas traen el binario Rust precompilado
dependencies = { "rafamadriz/friendly-snippets" },
event = "InsertEnter",
opts = {
    -- default: <C-Space> abre, <C-y> acepta, <Tab> salta huecos de snippet.
    -- 'super-tab' acepta con <Tab>; 'enter' acepta con <CR>.
    keymap = { preset = "default" },

    appearance = { nerd_font_variant = "mono" },

    -- El orden importa: es el orden en que se agrupan en el menú.
    sources = {
      default = { "lsp", "path", "snippets", "buffer" },
    },

    completion = {
      documentation = { auto_show = true, auto_show_delay_ms = 200 },
      ghost_text = { enabled = true },
      menu = { border = "rounded" },
    },

    signature = { enabled = true, window = { border = "rounded" } },

    fuzzy = { implementation = "prefer_rust_with_warning" },
},
opts_extend = { "sources.default" },
}
