import sanitizeHtml from 'sanitize-html';

const limpio = sanitizeHtml(sucio, {
  allowedTags: ['b', 'i', 'strong', 'em', 'a', 'p', 'ul', 'ol', 'li'],
  allowedAttributes: { a: ['href'] },
});
