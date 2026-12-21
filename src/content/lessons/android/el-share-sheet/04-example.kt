val varios = Intent(Intent.ACTION_SEND_MULTIPLE).apply {
    type = "*/*"
    putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("image/jpeg", "application/pdf"))
    putParcelableArrayListExtra(Intent.EXTRA_STREAM, ArrayList(uris))
    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
}
startActivity(Intent.createChooser(varios, null))
