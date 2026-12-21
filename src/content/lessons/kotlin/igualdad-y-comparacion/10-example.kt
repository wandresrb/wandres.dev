class Version(val mayor: Int, val menor: Int) : Comparable<Version> {
    override fun compareTo(other: Version): Int =
        compareValuesBy(this, other, Version::mayor, Version::menor)
}
