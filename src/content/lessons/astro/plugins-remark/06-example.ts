// remark-reading-time.mjs
import getReadingTime from 'reading-time';
import { toString } from 'mdast-util-to-string';

export function remarkReadingTime() {
  return function (tree, file) {
    const textoDelArbol = toString(tree);
    const tiempo = getReadingTime(textoDelArbol);
    // se inyecta en el frontmatter del documento
    file.data.astro.frontmatter.minutosLectura = tiempo.text;
  };
}
