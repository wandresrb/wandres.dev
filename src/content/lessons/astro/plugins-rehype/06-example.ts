// rehype-enlaces-externos.mjs
import { visit } from 'unist-util-visit';

export function rehypeEnlacesExternos() {
  return function (tree) {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'a') return;
      const href = node.properties?.href ?? '';
      if (href.startsWith('http')) {
        node.properties.target = '_blank';
        node.properties.rel = 'noopener noreferrer';
      }
    });
  };
}
