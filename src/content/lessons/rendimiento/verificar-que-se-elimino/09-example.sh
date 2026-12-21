esbuild src/main.ts --bundle --minify --metafile=meta.json --outfile=dist/app.js
node -e "
  const m=JSON.parse(require('fs').readFileSync('meta.json','utf8'));
  const objetivo=process.argv[1];
  let encontrado=false;
  for(const [salida,info] of Object.entries(m.outputs)){
    for(const [entrada,d] of Object.entries(info.inputs??{})){
      if(entrada.includes(objetivo)){ encontrado=true; console.log(salida,entrada,d.bytesInOutput,'bytes'); }
    }
  }
  if(!encontrado) console.log('NO esta en la salida:', objetivo);
" node_modules/la-biblioteca
