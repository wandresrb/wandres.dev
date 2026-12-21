// 1. El sello de una escritura: contador logico e identificador de replica
const sello = { t: 17, replica: "r-7f3a" };

// 2. La marca unica de una adicion: identifica esa aportacion concreta
const marca = { replica: "r-7f3a", n: 42 };

// 3. El conjunto de marcas observadas al eliminar algo
const observadas = [
  { replica: "r-7f3a", n: 42 },
  { replica: "r-91bd", n: 8 },
];
