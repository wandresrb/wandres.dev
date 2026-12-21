const fusionA = ORSet.merge(A, B);
const fusionB = ORSet.merge(B, A);
console.log("5. las dos replicas intercambian estado");
console.log("   A tras mezclar:", fusionA.values(), "vivas:", fusionA.vivas("leche"));
console.log("   B tras mezclar:", fusionB.values(), "vivas:", fusionB.vivas("leche"));
console.log("   convergen:", serializar(fusionA) === serializar(fusionB));
console.log("   estado comun:", serializar(fusionA));
