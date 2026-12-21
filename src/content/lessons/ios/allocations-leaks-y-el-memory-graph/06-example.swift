final class CacheDeMiniaturas {
    private let cache = NSCache<NSString, UIImage>()

    init() {
        cache.countLimit = 200
        cache.totalCostLimit = 32 * 1024 * 1024
    }

    func imagen(para clave: String) -> UIImage? {
        cache.object(forKey: clave as NSString)
    }
}
