loader: glob({
  pattern: '**/*.md',
  base: './src/content/blog',
  generateId: ({ entry, data }) => data.slug ?? entry,
})
