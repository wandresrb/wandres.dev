node -e "
  const fs=require('fs'), path=require('path');
  const base='node_modules';
  for (const nombre of fs.readdirSync(base)) {
    if (nombre.startsWith('.')) continue;
    const dirs = nombre.startsWith('@')
      ? fs.readdirSync(path.join(base,nombre)).map(s=>path.join(nombre,s))
      : [nombre];
    for (const d of dirs) {
      const p = path.join(base, d, 'package.json');
      if (!fs.existsSync(p)) continue;
      const j = JSON.parse(fs.readFileSync(p,'utf8'));
      const esm = !!(j.module || (j.exports && JSON.stringify(j.exports).includes('import')));
      const se  = j.sideEffects;
      if (esm && se === undefined) console.log('SIN sideEffects:', d);
    }
  }
"
