void actualizar(void)
{
	spin_lock(&foo_lock);
	ASSERT_EXCLUSIVE_WRITER(shared_foo);   /* nadie mas debe escribir aqui */
	WRITE_ONCE(shared_foo, nuevo);
	spin_unlock(&foo_lock);
}
