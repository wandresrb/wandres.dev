await withTaskGroup(of: (Int, Miniatura?).self) { grupo in
    for (i, url) in urls.enumerated() {
        grupo.addTask { (i, await generarMiniatura(url)) }
    }
    var buffer = [Miniatura?](repeating: nil, count: urls.count)
    for await (i, m) in grupo { buffer[i] = m }
    return buffer.compactMap { $0 }
}
