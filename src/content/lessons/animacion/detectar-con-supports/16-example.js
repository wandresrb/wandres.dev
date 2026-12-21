const hayTimelines =
  CSS.supports('animation-timeline', 'scroll()') ||
  CSS.supports('animation-timeline: scroll()');

if (!hayTimelines) {
  await import('scroll-timeline-polyfill');
}
