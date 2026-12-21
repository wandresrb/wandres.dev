cd dist/assets

# 1. Sintaxis moderna presente: si no aparece nada, algo la esta bajando
grep -c 'async function\|=>\|??\|?\.' *.js | head

# 2. Ayudantes del transpilador: si aparecen, el objetivo es antiguo
grep -o '_asyncToGenerator\|regeneratorRuntime\|_createClass\|_objectSpread' *.js | sort | uniq -c

# 3. Polyfills del nucleo de compatibilidad
grep -c 'core-js\|es6-promise\|whatwg-fetch' *.js

# 4. Version efectiva de la sintaxis emitida, con el propio esbuild
npx esbuild --analyze --bundle /dev/null 2>/dev/null; node -e "
  const s=require('fs').readFileSync(process.argv[1],'utf8');
  const pruebas={'campos privados de clase':/#\w+\s*[=;)]/, 'encadenamiento opcional':/\?\./,
    'coalescencia nula':/\?\?/, 'funciones asincronas':/async\s+function|async\s*\(/, 'flecha':/=>/};
  for(const [n,re] of Object.entries(pruebas)) console.log(re.test(s)?'SI':'no ',n);
" *.js | head -20
