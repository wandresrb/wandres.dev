tile[li] = entrada[gid.x];
resultados[gid.x] = calculo(li);
workgroupBarrier();
storageBarrier();
// aqui todos ven tanto tile como resultados
