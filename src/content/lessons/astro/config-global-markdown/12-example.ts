// astro.config.mjs — el objeto markdown al completo
export default defineConfig({
  markdown: {
    gfm: true,
    smartypants: true,
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid'] },
    shikiConfig: { theme: 'catppuccin-mocha', wrap: false },
    remarkPlugins: [remarkReadingTime],
    rehypePlugins: [rehypeSlug, rehypeAutolinkHeadings],
    remarkRehype: { footnoteLabel: 'Notas al pie' },
  },
});
