// NO se cachea: el nombre de la funcion volatil aparece en el texto
const recientes = await sql`
  SELECT id, titulo FROM articulos WHERE creado_en > NOW() - INTERVAL '1 day'
`;

// SI se cachea: el instante se calcula en el Worker y viaja como parametro
const desde = new Date(Date.now() - 86400000).toISOString();
const cacheables = await sql`
  SELECT id, titulo FROM articulos WHERE creado_en > ${desde}
`;
