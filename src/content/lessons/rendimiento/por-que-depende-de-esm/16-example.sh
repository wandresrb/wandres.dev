node -e "
const m=JSON.parse(require('fs').readFileSync('meta.json','utf8'));
const cuenta={};
for(const k of Object.keys(m.inputs)){
    const mm=k.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/);
    if(!mm) continue;
    (cuenta[mm[1]] ??= new Set()).add(k.includes('/esm/')||k.endsWith('.mjs')?'esm':'cjs');
}
for(const [p,f] of Object.entries(cuenta)) if(f.size>1) console.log('DOBLE FORMATO:', p);
"
