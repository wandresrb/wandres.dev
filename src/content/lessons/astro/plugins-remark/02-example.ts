// Forma simplificada de un nodo mdast
type MdastNode = {
  type: string;        // 'heading', 'paragraph', 'link', 'code'...
  children?: MdastNode[];
  value?: string;      // texto, en nodos de hoja
  depth?: number;      // nivel, en encabezados
};
