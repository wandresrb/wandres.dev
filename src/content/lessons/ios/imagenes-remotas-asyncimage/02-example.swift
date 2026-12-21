AsyncImage(url: url, transaction: Transaction(animation: .easeIn(duration: 0.2))) { fase in
    switch fase {
    case .empty:
        ProgressView()
    case .success(let imagen):
        imagen
            .resizable()
            .scaledToFill()
    case .failure:
        Image(systemName: "photo.badge.exclamationmark")
            .foregroundStyle(.secondary)
    @unknown default:
        Color.clear
    }
}
.frame(width: 120, height: 120)
.clipped()
