@OptIn(ExperimentalForeignApi::class)
class FuenteDeDatos(private val filas: List<String>) : NSObject(), UITableViewDataSourceProtocol {

    override fun tableView(tableView: UITableView, numberOfRowsInSection: NSInteger): NSInteger =
        filas.size.toLong()

    override fun tableView(tableView: UITableView, cellForRowAtIndexPath: NSIndexPath): UITableViewCell {
        val celda = UITableViewCell(style = UITableViewCellStyleDefault, reuseIdentifier = "c")
        celda.textLabel?.text = filas[cellForRowAtIndexPath.row.toInt()]
        return celda
    }
}

fun descargar(url: NSURL, alTerminar: (NSData?, NSError?) -> Unit) {
    NSURLSession.sharedSession.dataTaskWithURL(url) { datos, _, error ->
        alTerminar(datos, error)          // un bloque es una lambda, con capturas
    }.resume()
}
