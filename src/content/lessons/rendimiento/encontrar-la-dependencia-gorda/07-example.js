// Antes: 180 KB, todas las localizaciones
import { format } from 'date-fns';
import { es, en, fr, de, it, pt, nl } from 'date-fns/locale';

// Despues: la localizacion se carga a demanda, ~4 KB cada una
const locales = {
  es: () => import('date-fns/locale/es'),
  en: () => import('date-fns/locale/en-US'),
};
const { default: locale } = await locales[idioma]();
