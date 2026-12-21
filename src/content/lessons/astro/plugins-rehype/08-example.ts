import { visit } from 'unist-util-visit';

// El test como función: filtra en el propio recorrido
export function rehypeClaseExternos() {
  const esExterno = (n) =>
    n.tagName === 'a' && String(n.properties?.href).startsWith('http');
  return (tree) => {
    visit(tree, esExterno, (node) => {
      node.properties.className = ['externo'];
    });
  };
}
