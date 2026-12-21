return {
  cmd = { "tailwindcss-language-server", "--stdio" },
  filetypes = {
    "html", "css", "scss", "less", "astro", "svelte", "vue",
    "javascript", "javascriptreact", "typescript", "typescriptreact",
  },
  root_markers = {
    "tailwind.config.js", "tailwind.config.ts",
    "postcss.config.js", "package.json", ".git",
  },
  settings = {
    tailwindCSS = {
      -- Funciones en las que también quieres completado de clases
      classFunctions = { "tw", "clsx", "cva", "cn" },
      -- Atributos que contienen clases
      classAttributes = { "class", "className", "class:list", "classList" },
    },
  },
}
