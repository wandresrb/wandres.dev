// webpack: activar una condition propia "internal" y priorizar "module"
module.exports = {
  resolve: {
    conditionNames: ["internal", "import", "module", "browser", "default"],
    mainFields: ["module", "browser", "main"]
  }
}
