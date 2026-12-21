const resultado = await performance.measureUserAgentSpecificMemory();
// {
//   bytes: 58230145,
//   breakdown: [
//     { bytes: 41000000,
//       attribution: [{ url: 'https://ejemplo.com/', scope: 'Window' }],
//       types: ['JavaScript'] },
//     { bytes: 12000000,
//       attribution: [{ url: 'https://ejemplo.com/', scope: 'Window' }],
//       types: ['DOM'] },
//     ...
//   ]
// }
