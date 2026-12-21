precedencegroup PotenciaPrecedence {
    higherThan: MultiplicationPrecedence
    associativity: right
}

infix operator **: PotenciaPrecedence
