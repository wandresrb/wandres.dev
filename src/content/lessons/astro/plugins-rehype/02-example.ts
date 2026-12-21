// Forma simplificada de un nodo element del hast
type HastElement = {
  type: 'element';
  tagName: string;                       // 'h2', 'a', 'img'...
  properties: Record<string, unknown>;   // { id, className, href... }
  children: HastElement[];
};
