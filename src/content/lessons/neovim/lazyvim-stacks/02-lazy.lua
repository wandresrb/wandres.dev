spec = {
  { "LazyVim/LazyVim", import = "lazyvim.plugins" },

  -- Nuestros stacks
  { import = "lazyvim.plugins.extras.lang.clangd" },      -- C / C++
  { import = "lazyvim.plugins.extras.lang.rust" },        -- Rust
  { import = "lazyvim.plugins.extras.lang.typescript" },  -- TS / JS
  { import = "lazyvim.plugins.extras.lang.tailwind" },    -- Tailwind
  { import = "lazyvim.plugins.extras.lang.json" },        -- JSON con schemas
  { import = "lazyvim.plugins.extras.linting.eslint" },   -- ESLint
  { import = "lazyvim.plugins.extras.formatting.prettier" },

  -- IA
  { import = "lazyvim.plugins.extras.ai.copilot" },

  { import = "plugins" },
},
