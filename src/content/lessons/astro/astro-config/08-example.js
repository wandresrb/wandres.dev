export default defineConfig({
  markdown: {
    syntaxHighlight: 'shiki',
    shikiConfig: { theme: 'catppuccin-mocha' },
  },
  vite: {
    resolve: {
      alias: { '@lib': '/src/lib' },
    },
  },
});
