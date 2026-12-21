import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

const busqueda = z.object({
  q: z.string().catch(''),                       // parseo total: catch da el defecto
  page: z.number().int().min(1).catch(1),
  sort: z.enum(['precio', 'novedad']).catch('novedad'),
});

export const Route = createFileRoute('/catalogo')({
  validateSearch: busqueda,                       // el esquema ES el codec
  component: () => {
    const { q, page, sort } = Route.useSearch();  // tipado, validado, canonico
    const navigate = Route.useNavigate();
    // escribir estado navegable es navegar: la URL es la unica fuente
    const filtrar = (nuevo: string) => navigate({ search: (s) => ({ ...s, q: nuevo, page: 1 }) });
  },
});
