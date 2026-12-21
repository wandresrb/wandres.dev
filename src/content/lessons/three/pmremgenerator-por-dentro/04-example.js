// Comentario del propio PMREMGenerator.js en r184:
// The prefiltering uses GGX VNDF (Visible Normal Distribution Function)
// importance sampling based on "Sampling the GGX Distribution of Visible
// Normals" (Heitz, 2018) to generate environment maps that accurately match
// the GGX BRDF used in material rendering.
const GGX_SAMPLES = 256;
