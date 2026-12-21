let punto = (0, 5)

switch punto {
case (0, 0):
    print("origen")
case (_, 0):
    print("sobre el eje x")
case (0, _):
    print("sobre el eje y")
case let (x, y) where x == y:
    print("en la diagonal")
default:
    print("en algun otro sitio")
}
