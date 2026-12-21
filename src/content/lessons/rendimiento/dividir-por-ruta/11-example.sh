# Con el metafichero de esbuild
node -e "
const m=JSON.parse(require('fs').readFileSync('meta.json','utf8'));
const salida=Object.entries(m.outputs).find(([k])=>k.includes('app'))[1];
Object.entries(salida.inputs)
    .filter(([k])=>/paginas|rutas|panel|editor/i.test(k))
    .forEach(([k,v])=>console.log(v.bytesInOutput, k));
"
