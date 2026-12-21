// Roughness incremental entre niveles, para no difuminar de mas.
const incrementalRoughness = Math.sqrt(
  targetRoughness * targetRoughness - sourceRoughness * sourceRoughness
);
