if (!CSS.supports('animation-timeline', 'scroll()')) {
  await import('scroll-timeline-polyfill');
}
