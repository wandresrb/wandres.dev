static unsigned int tun_chr_poll(struct file *file, poll_table *wait)
{
    struct tun_file *tfile = file->private_data;
    struct tun_struct *tun = __tun_get(tfile);
    struct sock *sk = tun->sk;          /* 1. dereferencia de tun */

    if (!tun)                            /* 2. comprobacion de nulidad */
        return POLLERR;
    /* ... uso de sk ... */
}
