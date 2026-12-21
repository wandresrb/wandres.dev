function factorial(n) {
  let r = 1n;
  for (let i = 2n; i <= BigInt(n); i += 1n) r *= i;
  return r;
}

// Ordenes de entrega compatibles con el orden local de cada replica.
function entrelazados(replicas, opsPorReplica) {
  let r = factorial(replicas * opsPorReplica);
  for (let i = 0; i < replicas; i += 1) r /= factorial(opsPorReplica);
  return r;
}

for (const [n, m] of [[2, 2], [2, 3], [3, 5], [4, 10]]) {
  console.log(n, m, entrelazados(n, m).toString());
}
// 2 2  6
// 2 3  20
// 3 5  756756
// 4 10 4705360871073570227520
