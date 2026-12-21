// vite.config.js
export default {
  resolve: {
    alias: {
      "@": "/src",
      "@components": "/src/components"
    },
    extensions: [".mjs", ".js", ".ts", ".jsx", ".tsx", ".json"],
    mainFields: ["browser", "module", "jsnext:main", "main"],
    conditions: ["browser", "development"],
    dedupe: ["react", "react-dom"]
  }
}
