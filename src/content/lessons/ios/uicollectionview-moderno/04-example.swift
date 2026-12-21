enum Seccion: Hashable { case destacados, recientes }

var instantanea = NSDiffableDataSourceSnapshot<Seccion, Articulo.ID>()
instantanea.appendSections([.destacados, .recientes])
instantanea.appendItems(destacados.map(\.id), toSection: .destacados)
instantanea.appendItems(recientes.map(\.id), toSection: .recientes)
await fuente.apply(instantanea, animatingDifferences: true)
