resolve: {
  extensions: [".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".json"],
  mainFields: ["browser", "module", "jsnext:main", "main"],
  conditions: ["module", "browser", "development|production"],
}
