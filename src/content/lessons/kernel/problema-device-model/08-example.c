/* nadie sabe cuantos punteros vivos hay a un device: por eso se cuentan */
struct device *get_device(struct device *dev);  /* +1 a kobj.kref         */
void           put_device(struct device *dev);   /* -1; en 0 llama release */
