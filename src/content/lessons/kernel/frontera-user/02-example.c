/* traer datos DEL usuario al kernel */
char kbuf[128];
if (copy_from_user(kbuf, user_ptr, len))   /* devuelve nº de bytes NO copiados */
	return -EFAULT;                     /* si no es 0, la dirección era mala */

/* enviar datos DEL kernel al usuario */
if (copy_to_user(user_ptr, kbuf, len))
	return -EFAULT;
