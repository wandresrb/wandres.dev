const porPalabras = new Intl.Segmenter('es', { granularity: 'word' });
const porGrafemas = new Intl.Segmenter('es', { granularity: 'grapheme' });

[...porPalabras.segment('Hola, ¿qué tal?')].map(s => s.segment);
// ['Hola', ',', ' ', '¿', 'qué', ' ', 'tal', '?']
