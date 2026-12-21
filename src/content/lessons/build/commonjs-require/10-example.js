if (soporteNativo()) {
  module.exports = require("./impl-nativa.js");
} else {
  module.exports = require("./impl-js.js");
}
