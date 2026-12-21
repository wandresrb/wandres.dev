# Dependencias que aparecen o desaparecen respecto a la rama base.
git show origin/main:package-lock.json > /tmp/lock-base.json

node -e '
const base = require("/tmp/lock-base.json").packages || {};
const actual = require("./package-lock.json").packages || {};
const nombres = (p) => new Set(
  Object.keys(p).filter((k) => k.startsWith("node_modules/"))
);
const b = nombres(base), a = nombres(actual);
const nuevas = [...a].filter((x) => !b.has(x));
const idas   = [...b].filter((x) => !a.has(x));
if (nuevas.length) console.log("Dependencias nuevas:\n  " + nuevas.join("\n  "));
if (idas.length)   console.log("Dependencias eliminadas:\n  " + idas.join("\n  "));
'
