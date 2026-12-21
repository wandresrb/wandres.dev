// Sombra cara: el sistema deduce la silueta del contenido en cada fotograma
.shadow(radius: 8)

// Sombra barata: la geometria es conocida de antemano
.background(
    RoundedRectangle(cornerRadius: 12)
        .fill(.background)
        .shadow(radius: 8)
)
