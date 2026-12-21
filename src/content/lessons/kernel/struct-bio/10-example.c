struct bio_vec bv;
struct bvec_iter iter;

bio_for_each_segment(bv, bio, iter) {
	void *buf = bvec_kmap_local(&bv);        /* mapea el segmento */
	/* ... tocar bv.bv_len bytes del dispositivo hacia/desde buf ... */
	kunmap_local(buf);
}
