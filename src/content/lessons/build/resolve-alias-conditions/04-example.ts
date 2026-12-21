resolve: {
  alias: [
    { find: /^~(.+)/, replacement: "$1" },      // ~lib pasa a lib
    { find: "lodash", replacement: "lodash-es" }, // fuerza la variante ESM
  ],
}
