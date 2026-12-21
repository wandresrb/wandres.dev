const segunda = ORSet.merge(fusionA, new ORSet("A"));
const muertas2 = segunda.remove("leche");
console.log("6. A vuelve a retirar y ahora mata", JSON.stringify(muertas2), "->", segunda.values());
