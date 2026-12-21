operator fun ResultSet.iterator(): Iterator<ResultSet> = object : Iterator<ResultSet> {
    override fun hasNext(): Boolean = next()
    override fun next(): ResultSet = this@iterator
}
