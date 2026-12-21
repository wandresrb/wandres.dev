// Sustituye el elemento por un <path> equivalente, conservando id y atributos
MorphSVGPlugin.convertToPath("#cuadrado");

// O de golpe, todos los primitivos del documento
MorphSVGPlugin.convertToPath("circle, rect, ellipse, line, polygon, polyline");
