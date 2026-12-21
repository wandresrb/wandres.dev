fun contador(): () -> Int {
    var n = 0                       // capturada y mutada desde dentro
    return object : () -> Int {
        override fun invoke(): Int = ++n
    }
}
