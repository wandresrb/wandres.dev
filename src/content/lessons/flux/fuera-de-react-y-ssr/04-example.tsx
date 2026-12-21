function Cursor() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // subscribeWithSelector permite escuchar solo una porcion
    return usePuntero.subscribe(
      (s) => s.x,
      (x) => { if (ref.current) ref.current.style.transform = `translateX(${x}px)` },
      { fireImmediately: true },
    )
  }, [])

  return <div ref={ref} className="cursor" />
}
