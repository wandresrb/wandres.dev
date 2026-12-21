// TRAMPA: cada paso construye un array nuevo copiando el anterior
let malo = palabras.reduce([String]()) { acc, p in acc + [p] }   // O(n al cuadrado)

// CORRECTO: un solo bufer que se muta en su sitio
let bueno = palabras.reduce(into: [String]()) { acc, p in acc.append(p) }  // O(n)
