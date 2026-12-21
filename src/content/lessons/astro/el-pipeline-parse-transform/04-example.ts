import { parse } from '@astrojs/compiler';

const fuente = `---\nconst n = 1;\n---\n<h1>Hola {n}</h1>`;
const { ast, diagnostics } = await parse(fuente);

// ast.type === 'root'; sus children son frontmatter, elementos, texto...
console.log(ast.children.map((nodo) => nodo.type));
