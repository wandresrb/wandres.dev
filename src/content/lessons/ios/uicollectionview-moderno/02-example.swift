// Un carrusel horizontal dentro de una lista vertical, sin subclases
func seccionCarrusel() -> NSCollectionLayoutSection {
    let elemento = NSCollectionLayoutItem(layoutSize: .init(
        widthDimension: .fractionalWidth(1),
        heightDimension: .fractionalHeight(1)))

    let grupo = NSCollectionLayoutGroup.horizontal(layoutSize: .init(
        widthDimension: .fractionalWidth(0.85),
        heightDimension: .absolute(220)), subitems: [elemento])

    let seccion = NSCollectionLayoutSection(group: grupo)
    seccion.orthogonalScrollingBehavior = .groupPagingCentered
    seccion.interGroupSpacing = 12
    return seccion
}
