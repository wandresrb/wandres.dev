const a = require("./config.js");
const b = require("./config.js");
console.log(a === b); // true — mismo objeto cacheado

delete require.cache[require.resolve("./config.js")]; // forzar recarga
