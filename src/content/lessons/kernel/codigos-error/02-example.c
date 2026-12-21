ret = operacion_que_puede_fallar();
if (ret)
	return ret;          /* propaga el error ORIGINAL, no un -EINVAL genérico */
