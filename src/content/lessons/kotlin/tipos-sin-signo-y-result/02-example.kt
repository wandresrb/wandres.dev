// forma esencial de la declaracion en la biblioteca estandar
@JvmInline
public value class UInt internal constructor(internal val data: Int) : Comparable<UInt> {

    public operator fun plus(other: UInt): UInt = UInt(this.data + other.data)

    public operator fun div(other: UInt): UInt = uintDivide(this, other)

    override fun toString(): String = toLong().toString()
}
