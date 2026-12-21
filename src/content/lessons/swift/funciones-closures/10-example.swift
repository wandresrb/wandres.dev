func conectar(host: String, puerto: Int = 443) {
    print("\(host):\(puerto)")
}
conectar(host: "api.com")            // usa 443
conectar(host: "api.com", puerto: 80) // lo sobreescribe
